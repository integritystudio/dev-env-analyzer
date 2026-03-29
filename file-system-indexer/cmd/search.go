package cmd

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/cobra"

	"fsindex/internal/export"
	"fsindex/internal/index"
	"fsindex/internal/search"
)

var searchCmd = &cobra.Command{
	Use:   "search <query>",
	Short: "Search the index",
	Args:  cobra.MinimumNArgs(1),
	RunE:  runSearch,
}

var (
	flagHighlight    bool
	flagLimit        int
	flagOutputFormat string
	flagOutputFile   string
	flagContextLines int
)

func init() {
	rootCmd.AddCommand(searchCmd)
	searchCmd.Flags().BoolVar(&flagHighlight, "highlight", true, "highlight matched terms (ANSI colors)")
	searchCmd.Flags().IntVar(&flagLimit, "limit", 0, "max results (0 = unlimited)")
	searchCmd.Flags().StringVar(&flagOutputFormat, "format", "table", "output format: table, json, csv")
	searchCmd.Flags().StringVar(&flagOutputFile, "output", "", "write output to file instead of stdout")
	searchCmd.Flags().IntVar(&flagContextLines, "context", 1, "context lines around content snippet matches")
}

func runSearch(cmd *cobra.Command, args []string) error {
	queryStr := strings.Join(args, " ")

	store, err := index.Load(indexFile)
	if err != nil {
		return fmt.Errorf("load index %q: %w\nRun 'fsindex index <path>' first.", indexFile, err)
	}

	q, err := search.Parse(queryStr)
	if err != nil {
		return fmt.Errorf("invalid query: %w", err)
	}

	contentQuery := search.ExtractContentQuery(q)
	opts := search.Options{
		Query:        q,
		ContentQuery: contentQuery,
		Limit:        flagLimit,
		ContextLines: flagContextLines,
	}

	results := search.Run(store, opts)

	out := os.Stdout
	if flagOutputFile != "" {
		f, err := os.Create(flagOutputFile)
		if err != nil {
			return fmt.Errorf("create output file: %w", err)
		}
		defer f.Close()
		out = f
	}

	switch flagOutputFormat {
	case "json":
		return export.ExportResults(out, results, export.FormatJSON)
	case "csv":
		return export.ExportResults(out, results, export.FormatCSV)
	default:
		printSearchResults(out, results, contentQuery)
	}

	fmt.Fprintf(os.Stderr, "\n%d result(s)\n", len(results))
	return nil
}

func printSearchResults(out *os.File, results []search.Result, contentQuery string) {
	for _, r := range results {
		e := r.Entry

		// Header line: path.
		pathStr := e.Path
		if flagHighlight && contentQuery != "" {
			pathStr = search.Cyan(e.Path)
		} else if flagHighlight {
			pathStr = search.Cyan(e.Path)
		}
		fmt.Fprintln(out, pathStr)

		// Metadata line.
		meta := fmt.Sprintf("  %s  %s  %s",
			search.FormatSize(e.Size),
			e.ModTime.Format("2006-01-02 15:04"),
			e.Mode.String(),
		)
		if e.IsDir {
			meta += "  [dir]"
		}
		if e.IsText {
			meta += "  [text]"
		}
		if e.Checksum != "" {
			meta += "  " + e.Checksum[:8] + "..."
		}
		fmt.Fprintln(out, search.Bold(meta))

		// Content snippets.
		for _, s := range r.Snippets {
			prefix := fmt.Sprintf("  L%-4d ", s.Line)
			highlighted := s.Text
			if flagHighlight && contentQuery != "" {
				highlighted = search.HighlightAll(s.Text, contentQuery)
			}
			// Indent each line of multi-line context.
			lines := strings.Split(highlighted, "\n")
			for _, l := range lines {
				fmt.Fprintf(out, "%s%s\n", prefix, l)
				prefix = strings.Repeat(" ", len(prefix))
			}
		}
		fmt.Fprintln(out)
	}
}
