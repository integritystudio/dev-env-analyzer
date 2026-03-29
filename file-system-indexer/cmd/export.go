package cmd

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/cobra"

	exp "fsindex/internal/export"
	"fsindex/internal/index"
	"fsindex/internal/search"
)

var exportCmd = &cobra.Command{
	Use:   "export",
	Short: "Export the full index to JSON or CSV",
	RunE:  runExport,
}

var (
	flagExportFormat string
	flagExportOutput string
	flagExportQuery  string
)

func init() {
	rootCmd.AddCommand(exportCmd)
	exportCmd.Flags().StringVar(&flagExportFormat, "format", "json", "output format: json, csv")
	exportCmd.Flags().StringVar(&flagExportOutput, "output", "", "output file (default: stdout)")
	exportCmd.Flags().StringVar(&flagExportQuery, "query", "", "optional query to filter exported entries")
}

func runExport(cmd *cobra.Command, args []string) error {
	store, err := index.Load(indexFile)
	if err != nil {
		return fmt.Errorf("load index: %w", err)
	}

	out := os.Stdout
	if flagExportOutput != "" {
		f, err := os.Create(flagExportOutput)
		if err != nil {
			return fmt.Errorf("create output: %w", err)
		}
		defer f.Close()
		out = f
	}

	format := exp.Format(strings.ToLower(flagExportFormat))

	if flagExportQuery != "" {
		q, err := search.Parse(flagExportQuery)
		if err != nil {
			return fmt.Errorf("invalid query: %w", err)
		}
		results := search.Run(store, search.Options{Query: q})
		fmt.Fprintf(os.Stderr, "Exporting %d entries...\n", len(results))
		return exp.ExportResults(out, results, format)
	}

	fmt.Fprintf(os.Stderr, "Exporting %d entries...\n", len(store.Entries))
	return exp.ExportStore(out, store, format)
}
