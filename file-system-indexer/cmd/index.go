package cmd

import (
	"context"
	"fmt"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/spf13/cobra"

	"fsindex/internal/index"
	"fsindex/internal/indexer"
	"fsindex/internal/search"
)

var indexCmd = &cobra.Command{
	Use:   "index [path]",
	Short: "Index a directory tree",
	Args:  cobra.MaximumNArgs(1),
	RunE:  runIndex,
}

// vendorDirs are excluded when --no-vendor is set.
var vendorDirs = []string{
	"node_modules", ".pnpm", ".yarn", "vendor",
	".git", ".hg", ".svn",
	"__pycache__", ".tox", ".venv", "venv",
	"dist", "build", ".next", ".nuxt",
	".cache", ".parcel-cache",
	// vendored Vim plugin directories
	"ale", "Align", "fzf", "fzf.vim", "nerdtree", "tagbar",
	"tlib_vim", "vim-addon-mw-utils", "vim-bundler", "vim-colors-solarized",
	"vim-commentary", "vim-cucumber", "vim-dispatch", "vim-endwise",
	"vim-fugitive", "vim-graphql", "vim-indent-guides", "vim-javascript",
	"vim-jsx-pretty", "vim-mustache-handlebars", "vim-rails", "vim-repeat",
	"vim-ruby", "vim-slim", "vim-snipmate", "vim-styled-components",
	"vim-surround", "vim-tmux-navigator", "vim-unimpaired", "vim-vividchalk",
	"Vundle.vim",
}

var (
	flagMaxDepth    int
	flagWorkers     int
	flagChecksum    bool
	flagContent     bool
	flagIncremental bool
	flagExclude     []string
	flagNoVendor    bool
	flagMaxFileSize string
	flagQuiet       bool
)

func init() {
	rootCmd.AddCommand(indexCmd)
	indexCmd.Flags().IntVar(&flagMaxDepth, "depth", -1, "max directory depth (-1 = unlimited)")
	indexCmd.Flags().IntVar(&flagWorkers, "workers", 0, "worker goroutines (0 = NumCPU)")
	indexCmd.Flags().BoolVar(&flagChecksum, "checksum", false, "compute SHA-256 checksums (enables duplicate detection)")
	indexCmd.Flags().BoolVar(&flagContent, "content", false, "detect text vs binary files")
	indexCmd.Flags().BoolVar(&flagIncremental, "incremental", false, "skip files with unchanged mod time")
	indexCmd.Flags().StringArrayVar(&flagExclude, "exclude", nil, "glob patterns to exclude (e.g. '*.tmp', '.git')")
	indexCmd.Flags().BoolVar(&flagNoVendor, "no-vendor", true, "exclude node_modules, vendor, .git, dist, build, cache dirs (use --no-vendor=false to disable)")
	indexCmd.Flags().StringVar(&flagMaxFileSize, "max-file-size", "", "skip files larger than this (e.g. 100MB)")
	indexCmd.Flags().BoolVar(&flagQuiet, "quiet", false, "suppress progress output")
}

func runIndex(cmd *cobra.Command, args []string) error {
	root := "."
	if len(args) > 0 {
		root = args[0]
	}
	absRoot, err := resolveDir(root)
	if err != nil {
		return err
	}

	var maxFileSize int64
	if flagMaxFileSize != "" {
		sz, err := parseHumanSize(flagMaxFileSize)
		if err != nil {
			return fmt.Errorf("invalid --max-file-size: %w", err)
		}
		maxFileSize = sz
	}

	if flagNoVendor {
		flagExclude = append(flagExclude, vendorDirs...)
	}

	var existing *index.Store
	if flagIncremental {
		existing, _ = index.Load(indexFile) // ignore error; start fresh if missing
	}

	cfg := indexer.Config{
		Root:        absRoot,
		MaxDepth:    flagMaxDepth,
		Workers:     flagWorkers,
		Checksum:    flagChecksum,
		ContentScan: flagContent,
		Incremental: flagIncremental,
		Exclude:     flagExclude,
		MaxFileSize: maxFileSize,
	}

	ix := indexer.New(cfg, existing)

	ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer cancel()

	var progress func(*indexer.Stats)
	if !flagQuiet {
		progress = printProgress
	}

	fmt.Fprintf(os.Stderr, "Indexing %s ...\n", absRoot)
	store, err := ix.Run(ctx, progress)
	if err != nil {
		return fmt.Errorf("index: %w", err)
	}

	if !flagQuiet {
		// Clear progress line.
		fmt.Fprintf(os.Stderr, "\r%s\r", strings.Repeat(" ", 80))
	}

	if saveErr := store.Save(indexFile); saveErr != nil {
		return fmt.Errorf("save index: %w", saveErr)
	}

	st := ix.Stats
	stats := store.Stats()
	fmt.Printf("Indexed %s\n", absRoot)
	fmt.Printf("  Files:     %d\n", stats.Files)
	fmt.Printf("  Dirs:      %d\n", stats.Dirs)
	fmt.Printf("  Size:      %s\n", search.FormatSize(stats.TotalSize))
	fmt.Printf("  Skipped:   %d\n", st.FilesSkipped.Load())
	fmt.Printf("  Errors:    %d\n", st.Errors.Load())
	fmt.Printf("  Duration:  %s\n", st.Duration.Round(time.Millisecond))
	fmt.Printf("  Throughput: %.0f files/s\n", st.FilesPerSecond())
	fmt.Printf("  Index:     %s\n", indexFile)
	return nil
}

func printProgress(s *indexer.Stats) {
	files := s.FilesProcessed.Load()
	dirs := s.DirsProcessed.Load()
	bytes := s.BytesProcessed.Load()
	elapsed := time.Since(s.StartTime).Round(time.Second)
	fps := s.FilesPerSecond()
	fmt.Fprintf(os.Stderr, "\r  files: %6d  dirs: %5d  size: %8s  %.0f/s  %s",
		files, dirs, search.FormatSize(bytes), fps, elapsed)
}

func resolveDir(path string) (string, error) {
	info, err := os.Stat(path)
	if err != nil {
		return "", fmt.Errorf("path %q: %w", path, err)
	}
	if !info.IsDir() {
		return "", fmt.Errorf("%q is not a directory", path)
	}
	return path, nil
}

func parseHumanSize(s string) (int64, error) {
	multipliers := map[string]int64{
		"B":  1,
		"KB": 1024,
		"MB": 1024 * 1024,
		"GB": 1024 * 1024 * 1024,
		"TB": 1024 * 1024 * 1024 * 1024,
	}
	upper := strings.ToUpper(strings.TrimSpace(s))
	for suffix, mult := range multipliers {
		if strings.HasSuffix(upper, suffix) {
			numStr := strings.TrimSuffix(upper, suffix)
			var n float64
			if _, err := fmt.Sscanf(numStr, "%f", &n); err != nil {
				return 0, err
			}
			return int64(n * float64(mult)), nil
		}
	}
	var n int64
	if _, err := fmt.Sscanf(s, "%d", &n); err != nil {
		return 0, fmt.Errorf("cannot parse size %q", s)
	}
	return n, nil
}
