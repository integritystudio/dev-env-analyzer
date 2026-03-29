package cmd

import (
	"fmt"
	"sort"
	"strings"

	"github.com/spf13/cobra"

	"fsindex/internal/index"
	"fsindex/internal/search"
)

var statsCmd = &cobra.Command{
	Use:   "stats",
	Short: "Show index statistics",
	RunE:  runStats,
}

func init() {
	rootCmd.AddCommand(statsCmd)
}

func runStats(cmd *cobra.Command, args []string) error {
	store, err := index.Load(indexFile)
	if err != nil {
		return fmt.Errorf("load index: %w", err)
	}

	st := store.Stats()

	fmt.Printf("Index:       %s\n", indexFile)
	fmt.Printf("Root:        %s\n", store.Root)
	fmt.Printf("Created:     %s\n", store.CreatedAt.Format("2006-01-02 15:04:05"))
	fmt.Printf("Updated:     %s\n", store.UpdatedAt.Format("2006-01-02 15:04:05"))
	fmt.Println()
	fmt.Printf("Files:       %d\n", st.Files)
	fmt.Printf("Dirs:        %d\n", st.Dirs)
	fmt.Printf("Total size:  %s\n", search.FormatSize(st.TotalSize))
	if st.TextFiles > 0 {
		fmt.Printf("Text files:  %d\n", st.TextFiles)
	}
	if st.DuplicateFiles > 0 {
		fmt.Printf("Duplicates:  %d (run 'fsindex dupes' for details)\n", st.DuplicateFiles)
	}

	// Extension breakdown.
	extCount := make(map[string]int)
	extSize := make(map[string]int64)
	for _, e := range store.Entries {
		if e.IsDir {
			continue
		}
		ext := e.Ext
		if ext == "" {
			ext = "(no ext)"
		}
		extCount[ext]++
		extSize[ext] += e.Size
	}

	type extRow struct {
		ext   string
		count int
		size  int64
	}
	rows := make([]extRow, 0, len(extCount))
	for ext, count := range extCount {
		rows = append(rows, extRow{ext, count, extSize[ext]})
	}
	sort.Slice(rows, func(i, j int) bool {
		return rows[i].count > rows[j].count
	})

	if len(rows) > 0 {
		top := rows
		if len(top) > 20 {
			top = top[:20]
		}
		fmt.Println()
		fmt.Println("Top extensions:")
		fmt.Printf("  %-12s  %8s  %10s\n", "ext", "files", "total size")
		fmt.Printf("  %s\n", strings.Repeat("-", 36))
		for _, r := range top {
			fmt.Printf("  %-12s  %8d  %10s\n", r.ext, r.count, search.FormatSize(r.size))
		}
	}

	return nil
}
