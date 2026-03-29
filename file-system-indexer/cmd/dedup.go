package cmd

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/cobra"

	"fsindex/internal/index"
	"fsindex/internal/search"
)

var dedupCmd = &cobra.Command{
	Use:   "dedup",
	Short: "Delete duplicate files, keeping one copy per group",
	Long: `Delete duplicate files within specified directories, keeping the first copy of each group.
Requires the index to have been built with --checksum.`,
	RunE: runDedup,
}

var flagDirs []string
var flagDryRun bool

func init() {
	rootCmd.AddCommand(dedupCmd)
	dedupCmd.Flags().StringArrayVar(&flagDirs, "dir", nil, "restrict deletion to files under this directory (repeatable)")
	dedupCmd.Flags().BoolVar(&flagDryRun, "dry-run", false, "print what would be deleted without deleting")
}

func runDedup(cmd *cobra.Command, args []string) error {
	store, err := index.Load(indexFile)
	if err != nil {
		return fmt.Errorf("load index: %w\nRun 'fsindex index --checksum <path>' first.", err)
	}

	groups := store.FindDuplicates()
	if len(groups) == 0 {
		fmt.Println("No duplicates found.")
		return nil
	}

	var deleted int
	var freed int64

	for _, g := range groups {
		targets := filterByDirs(g, flagDirs)
		if len(targets) < 2 {
			continue
		}
		// keep targets[0], delete the rest
		for _, f := range targets[1:] {
			if flagDryRun {
				fmt.Printf("would delete  %s  (%s)\n", f.Path, search.FormatSize(f.Size))
				freed += f.Size
				deleted++
				continue
			}
			if rmErr := os.Remove(f.Path); rmErr != nil {
				if !os.IsNotExist(rmErr) {
					fmt.Fprintf(os.Stderr, "error removing %s: %v\n", f.Path, rmErr)
				}
				continue
			}
			freed += f.Size
			deleted++
		}
	}

	label := "Deleted"
	if flagDryRun {
		label = "Would delete"
	}
	fmt.Printf("%s %d file(s), freed %s\n", label, deleted, search.FormatSize(freed))
	return nil
}

func filterByDirs(g index.DuplicateGroup, dirs []string) []index.FileEntry {
	if len(dirs) == 0 {
		return g.Files
	}
	var out []index.FileEntry
	for _, f := range g.Files {
		for _, d := range dirs {
			if strings.HasPrefix(f.Path, d) {
				out = append(out, f)
				break
			}
		}
	}
	return out
}
