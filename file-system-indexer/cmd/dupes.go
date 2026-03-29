package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"

	"fsindex/internal/index"
	"fsindex/internal/search"
)

var dupesCmd = &cobra.Command{
	Use:   "dupes",
	Short: "Find duplicate files by checksum",
	Long: `Find files that share identical content (SHA-256 checksum).
Requires the index to have been built with --checksum.`,
	RunE: runDupes,
}

var flagMinSize int64

func init() {
	rootCmd.AddCommand(dupesCmd)
	dupesCmd.Flags().Int64Var(&flagMinSize, "min-size", 0, "only report duplicates larger than this (bytes)")
}

func runDupes(cmd *cobra.Command, args []string) error {
	store, err := index.Load(indexFile)
	if err != nil {
		return fmt.Errorf("load index: %w\nRun 'fsindex index --checksum <path>' first.", err)
	}

	groups := store.FindDuplicates()
	if len(groups) == 0 {
		fmt.Println("No duplicates found.")
		fmt.Println("(If checksums are missing, re-index with --checksum flag.)")
		return nil
	}

	var totalWasted int64
	var reported int
	for _, g := range groups {
		if g.Files[0].Size < flagMinSize {
			continue
		}
		reported++
		fmt.Printf("Checksum: %s  Size: %s  Copies: %d  Wasted: %s\n",
			g.Checksum[:16]+"...",
			search.FormatSize(g.Files[0].Size),
			len(g.Files),
			search.FormatSize(g.WastedBytes),
		)
		for _, f := range g.Files {
			fmt.Printf("  %s\n", f.Path)
		}
		fmt.Println()
		totalWasted += g.WastedBytes
	}

	if reported == 0 {
		fmt.Printf("No duplicates larger than %s found.\n", search.FormatSize(flagMinSize))
		return nil
	}

	fmt.Printf("%d duplicate group(s)  total wasted: %s\n",
		reported, search.FormatSize(totalWasted))

	if totalWasted == 0 {
		_, _ = os.Stderr.WriteString("")
	}
	return nil
}
