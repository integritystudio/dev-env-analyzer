package indexer

import (
	"context"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"fsindex/internal/index"
)

// Config controls indexer behavior.
type Config struct {
	Root        string
	MaxDepth    int      // -1 = unlimited
	Workers     int      // 0 = runtime.NumCPU()
	Checksum    bool     // compute SHA-256 checksums
	ContentScan bool     // detect text vs binary
	Incremental bool     // skip entries with unchanged ModTime
	Exclude     []string // glob patterns matched against file/dir names
	MaxFileSize int64    // skip files larger than this (0 = no limit)
}

// Stats tracks indexing performance counters (goroutine-safe).
type Stats struct {
	FilesProcessed atomic.Int64
	DirsProcessed  atomic.Int64
	BytesProcessed atomic.Int64
	FilesSkipped   atomic.Int64
	Errors         atomic.Int64
	StartTime      time.Time
	Duration       time.Duration
}

// FilesPerSecond returns the current indexing throughput.
func (s *Stats) FilesPerSecond() float64 {
	elapsed := time.Since(s.StartTime).Seconds()
	if elapsed == 0 {
		return 0
	}
	return float64(s.FilesProcessed.Load()) / elapsed
}

type walkItem struct {
	path  string
	entry fs.DirEntry
	depth int
}

// Indexer builds a file system index concurrently.
type Indexer struct {
	cfg      Config
	existing *index.Store
	Stats    Stats
}

// New creates an Indexer. Pass existing store for incremental mode.
func New(cfg Config, existing *index.Store) *Indexer {
	if cfg.Workers <= 0 {
		cfg.Workers = runtime.NumCPU()
	}
	return &Indexer{cfg: cfg, existing: existing}
}

// Run traverses cfg.Root and returns the populated store.
// progress is called approximately every 250ms and may be nil.
func (ix *Indexer) Run(ctx context.Context, progress func(*Stats)) (*index.Store, error) {
	ix.Stats.StartTime = time.Now()
	store := index.New(ix.cfg.Root)

	walkCh := make(chan walkItem, ix.cfg.Workers*8)
	resultCh := make(chan index.FileEntry, ix.cfg.Workers*8)

	// Start worker pool.
	var wg sync.WaitGroup
	for range ix.cfg.Workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for item := range walkCh {
				if ctx.Err() != nil {
					return
				}
				if e := ix.processItem(item); e != nil {
					resultCh <- *e
				}
			}
		}()
	}

	go func() {
		wg.Wait()
		close(resultCh)
	}()

	// Progress reporter.
	if progress != nil {
		go func() {
			t := time.NewTicker(250 * time.Millisecond)
			defer t.Stop()
			for {
				select {
				case <-t.C:
					progress(&ix.Stats)
				case <-ctx.Done():
					return
				}
			}
		}()
	}

	// Directory walker (producer).
	walkErrCh := make(chan error, 1)
	go func() {
		defer close(walkCh)
		err := filepath.WalkDir(ix.cfg.Root, func(path string, d fs.DirEntry, err error) error {
			if err != nil {
				ix.Stats.Errors.Add(1)
				return nil // log and continue
			}
			if ctx.Err() != nil {
				return ctx.Err()
			}
			rel := strings.TrimPrefix(path, ix.cfg.Root)
			depth := strings.Count(rel, string(os.PathSeparator))
			if path != ix.cfg.Root {
				depth++ // root itself is depth 0
			}
			if ix.cfg.MaxDepth >= 0 && depth > ix.cfg.MaxDepth {
				if d.IsDir() {
					return fs.SkipDir
				}
				return nil
			}
			if ix.shouldExclude(d.Name()) {
				if d.IsDir() {
					return fs.SkipDir
				}
				return nil
			}
			select {
			case walkCh <- walkItem{path: path, entry: d, depth: depth}:
			case <-ctx.Done():
				return ctx.Err()
			}
			return nil
		})
		walkErrCh <- err
	}()

	// Collect results into store.
	for e := range resultCh {
		store.Entries[e.Path] = e
	}

	ix.Stats.Duration = time.Since(ix.Stats.StartTime)

	if err := <-walkErrCh; err != nil && err != context.Canceled {
		return store, fmt.Errorf("walk %s: %w", ix.cfg.Root, err)
	}
	return store, nil
}

func (ix *Indexer) shouldExclude(name string) bool {
	for _, pat := range ix.cfg.Exclude {
		if matched, _ := filepath.Match(pat, name); matched {
			return true
		}
	}
	return false
}

func (ix *Indexer) processItem(item walkItem) *index.FileEntry {
	info, err := item.entry.Info()
	if err != nil {
		ix.Stats.Errors.Add(1)
		return nil
	}

	isSymlink := item.entry.Type()&fs.ModeSymlink != 0

	// Incremental: reuse entry if ModTime is unchanged.
	if ix.cfg.Incremental && ix.existing != nil {
		if existing, ok := ix.existing.Entries[item.path]; ok {
			if existing.ModTime.Equal(info.ModTime()) {
				ix.Stats.FilesSkipped.Add(1)
				if info.IsDir() {
					ix.Stats.DirsProcessed.Add(1)
				} else {
					ix.Stats.FilesProcessed.Add(1)
					ix.Stats.BytesProcessed.Add(info.Size())
				}
				return &existing
			}
		}
	}

	e := &index.FileEntry{
		Path:      item.path,
		Name:      info.Name(),
		Ext:       strings.ToLower(filepath.Ext(info.Name())),
		Size:      info.Size(),
		ModTime:   info.ModTime(),
		Mode:      info.Mode(),
		IsDir:     info.IsDir(),
		IsSymlink: isSymlink,
		IndexedAt: time.Now(),
		Depth:     item.depth,
	}

	if info.IsDir() {
		ix.Stats.DirsProcessed.Add(1)
		return e
	}

	if isSymlink {
		return e
	}

	if ix.cfg.MaxFileSize > 0 && info.Size() > ix.cfg.MaxFileSize {
		ix.Stats.FilesSkipped.Add(1)
		return nil
	}

	if ix.cfg.ContentScan {
		e.IsText = isTextFile(item.path)
	}
	if ix.cfg.Checksum {
		if sum, err := computeChecksum(item.path); err == nil {
			e.Checksum = sum
		} else {
			ix.Stats.Errors.Add(1)
		}
	}

	ix.Stats.FilesProcessed.Add(1)
	ix.Stats.BytesProcessed.Add(info.Size())
	return e
}
