package search

import (
	"os"
	"sort"
	"strings"
	"sync"

	"fsindex/internal/index"
)

// Result represents a single search match.
type Result struct {
	Entry    index.FileEntry
	Snippets []Snippet // populated only for content: queries
}

// Snippet is a matching line from file content.
type Snippet struct {
	Line    int
	Text    string // surrounding context
	MatchAt int    // byte offset of match start within Text
	MatchLen int   // byte length of match
}

// Options controls search behavior.
type Options struct {
	Query         Query
	ContentQuery  string // extracted from content: filter; empty means no content scan
	Limit         int    // 0 = unlimited
	Workers       int    // for content scanning; 0 = 4
	ContextLines  int    // lines of context around snippet match
}

// Run executes the query against the store and returns sorted results.
func Run(store *index.Store, opts Options) []Result {
	if opts.Workers <= 0 {
		opts.Workers = 4
	}

	entries := make([]index.FileEntry, 0, len(store.Entries))
	for _, e := range store.Entries {
		entries = append(entries, e)
	}

	resultCh := make(chan Result, opts.Workers*4)
	entryCh := make(chan index.FileEntry, opts.Workers*4)

	var wg sync.WaitGroup
	for range opts.Workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for e := range entryCh {
				var contentCache string
				var contentOnce sync.Once
				readContent := func() string {
					contentOnce.Do(func() {
						data, err := os.ReadFile(e.Path)
						if err == nil {
							contentCache = string(data)
						}
					})
					return contentCache
				}

				if !opts.Query.Match(e, readContent) {
					continue
				}

				r := Result{Entry: e}
				if opts.ContentQuery != "" && e.IsText {
					r.Snippets = extractSnippets(readContent(), opts.ContentQuery, opts.ContextLines)
				}
				resultCh <- r
			}
		}()
	}

	go func() {
		for _, e := range entries {
			entryCh <- e
		}
		close(entryCh)
	}()

	go func() {
		wg.Wait()
		close(resultCh)
	}()

	var results []Result
	for r := range resultCh {
		results = append(results, r)
	}

	sort.Slice(results, func(i, j int) bool {
		return results[i].Entry.Path < results[j].Entry.Path
	})

	if opts.Limit > 0 && len(results) > opts.Limit {
		results = results[:opts.Limit]
	}
	return results
}

// extractContentQuery pulls the search term from a content: field filter.
// Returns empty string if none present.
func extractContentQuery(q Query) string {
	switch v := q.(type) {
	case *fieldQuery:
		if v.field == "content" {
			return v.value
		}
	case *andQuery:
		if s := extractContentQuery(v.left); s != "" {
			return s
		}
		return extractContentQuery(v.right)
	case *orQuery:
		if s := extractContentQuery(v.left); s != "" {
			return s
		}
		return extractContentQuery(v.right)
	case *notQuery:
		return extractContentQuery(v.child)
	}
	return ""
}

// ExtractContentQuery is the exported version for use by callers.
func ExtractContentQuery(q Query) string {
	return extractContentQuery(q)
}

func extractSnippets(content, term string, contextLines int) []Snippet {
	if contextLines <= 0 {
		contextLines = 1
	}
	lines := strings.Split(content, "\n")
	termLower := strings.ToLower(term)
	var snippets []Snippet

	for i, line := range lines {
		idx := strings.Index(strings.ToLower(line), termLower)
		if idx < 0 {
			continue
		}
		start := max(0, i-contextLines)
		end := min(len(lines)-1, i+contextLines)
		ctx := strings.Join(lines[start:end+1], "\n")
		// Adjust matchAt for context prefix.
		prefixLen := 0
		for j := start; j < i; j++ {
			prefixLen += len(lines[j]) + 1 // +1 for \n
		}
		snippets = append(snippets, Snippet{
			Line:     i + 1,
			Text:     ctx,
			MatchAt:  prefixLen + idx,
			MatchLen: len(term),
		})
		if len(snippets) >= 5 {
			break
		}
	}
	return snippets
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
