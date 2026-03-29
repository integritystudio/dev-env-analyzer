# file-system-indexer

High-performance file system indexer and search tool written in Go.

## File Structure

```
file-system-indexer/
├── main.go
├── go.mod
├── docs/BACKLOG.md
├── cmd/
│   ├── root.go     — CLI root + --index-file flag
│   ├── index.go    — index command
│   ├── search.go   — search command
│   ├── dupes.go    — duplicate detection command
│   ├── stats.go    — index statistics command
│   └── export.go   — export command
└── internal/
    ├── index/
    │   ├── entry.go  — FileEntry, DuplicateGroup types
    │   └── store.go  — JSON persistence, FindDuplicates, Stats
    ├── indexer/
    │   ├── indexer.go   — concurrent worker pool traversal
    │   └── metadata.go  — SHA-256 checksums, text detection
    ├── search/
    │   ├── query.go     — recursive descent parser + AST
    │   ├── engine.go    — concurrent search execution + snippet extraction
    │   └── highlight.go — ANSI colors, size formatting
    └── export/
        └── exporter.go  — JSON and CSV writers
```

## Usage

```bash
# Index with all features
fsindex index /some/dir --checksum --content --workers 8

# Incremental re-index (skips unchanged files)
fsindex index /some/dir --incremental --checksum --content

# Advanced queries with boolean operators
fsindex search "name:*.go AND size:>1KB"
fsindex search "(ext:.ts OR ext:.tsx) AND NOT path:*/node_modules/*"
fsindex search "content:TODO AND type:text"
fsindex search "date:>2024-01-01 AND size:>10MB"
fsindex search "perm:executable AND NOT type:dir"

# Duplicate detection (requires --checksum)
fsindex dupes --min-size 1048576   # only files >1MB

# Export
fsindex export --format csv --output results.csv
fsindex export --format json --query "ext:.go"

# Stats with extension breakdown
fsindex stats
```

## Design

- Worker pool via goroutines + channels; default workers = `runtime.NumCPU()`
- Incremental mode compares `ModTime` to skip unchanged files
- Content search reads files on-demand (no content stored in index — keeps index small)
- Query parser is a recursive descent parser supporting `AND`/`OR`/`NOT`/`()` with field filters for `name`, `path`, `ext`, `size`, `date`, `type`, `perm`, `content`, `checksum`
- Atomic progress counters (no lock contention on hot path)
- Atomic write of index via rename-over-temp pattern
