package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var indexFile string

var rootCmd = &cobra.Command{
	Use:   "fsindex",
	Short: "High-performance file system indexer and search tool",
	Long: `fsindex indexes directory trees and provides fast search with advanced query syntax.

Query syntax:
  name:*.go              match filename glob
  ext:.go                match extension
  path:/src/*            match path glob
  size:>1MB              size comparison (B, KB, MB, GB)
  size:1KB-10MB          size range
  date:>2024-01-01       modification date
  type:file|dir|text     file type
  perm:executable        permission filter
  content:"todo"         full-text search (requires --content during index)
  checksum:<sha256>      exact checksum match
  AND  OR  NOT  ()       boolean operators`,
}

// Execute is the entry point for the CLI.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func init() {
	rootCmd.PersistentFlags().StringVar(&indexFile, "index-file", ".fsindex.json",
		"path to the index file")
}
