package export

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"io"
	"strconv"
	"time"

	"fsindex/internal/index"
	"fsindex/internal/search"
)

// Format selects the output format.
type Format string

const (
	FormatJSON Format = "json"
	FormatCSV  Format = "csv"
)

// ExportResults writes search results in the specified format.
func ExportResults(w io.Writer, results []search.Result, format Format) error {
	switch format {
	case FormatJSON:
		return exportJSON(w, results)
	case FormatCSV:
		return exportCSV(w, results)
	default:
		return fmt.Errorf("unknown format: %s", format)
	}
}

// ExportStore writes the full index store in the specified format.
func ExportStore(w io.Writer, store *index.Store, format Format) error {
	entries := make([]index.FileEntry, 0, len(store.Entries))
	for _, e := range store.Entries {
		entries = append(entries, e)
	}

	results := make([]search.Result, len(entries))
	for i, e := range entries {
		results[i] = search.Result{Entry: e}
	}
	return ExportResults(w, results, format)
}

type jsonEntry struct {
	Path      string    `json:"path"`
	Name      string    `json:"name"`
	Ext       string    `json:"ext"`
	Size      int64     `json:"size"`
	ModTime   time.Time `json:"modTime"`
	Mode      string    `json:"mode"`
	IsDir     bool      `json:"isDir"`
	IsSymlink bool      `json:"isSymlink"`
	IsText    bool      `json:"isText,omitempty"`
	Checksum  string    `json:"checksum,omitempty"`
	IndexedAt time.Time `json:"indexedAt"`
	Depth     int       `json:"depth"`
}

func toJSONEntry(e index.FileEntry) jsonEntry {
	return jsonEntry{
		Path:      e.Path,
		Name:      e.Name,
		Ext:       e.Ext,
		Size:      e.Size,
		ModTime:   e.ModTime,
		Mode:      e.Mode.String(),
		IsDir:     e.IsDir,
		IsSymlink: e.IsSymlink,
		IsText:    e.IsText,
		Checksum:  e.Checksum,
		IndexedAt: e.IndexedAt,
		Depth:     e.Depth,
	}
}

func exportJSON(w io.Writer, results []search.Result) error {
	type output struct {
		Total   int         `json:"total"`
		Entries []jsonEntry `json:"entries"`
	}
	entries := make([]jsonEntry, len(results))
	for i, r := range results {
		entries[i] = toJSONEntry(r.Entry)
	}
	out := output{Total: len(entries), Entries: entries}
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	return enc.Encode(out)
}

var csvHeader = []string{
	"path", "name", "ext", "size", "modTime", "mode",
	"isDir", "isSymlink", "isText", "checksum", "indexedAt", "depth",
}

func exportCSV(w io.Writer, results []search.Result) error {
	cw := csv.NewWriter(w)
	if err := cw.Write(csvHeader); err != nil {
		return err
	}
	for _, r := range results {
		e := r.Entry
		record := []string{
			e.Path,
			e.Name,
			e.Ext,
			strconv.FormatInt(e.Size, 10),
			e.ModTime.Format(time.RFC3339),
			e.Mode.String(),
			strconv.FormatBool(e.IsDir),
			strconv.FormatBool(e.IsSymlink),
			strconv.FormatBool(e.IsText),
			e.Checksum,
			e.IndexedAt.Format(time.RFC3339),
			strconv.Itoa(e.Depth),
		}
		if err := cw.Write(record); err != nil {
			return err
		}
	}
	cw.Flush()
	return cw.Error()
}
