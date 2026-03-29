package index

import (
	"io/fs"
	"time"
)

const DefaultIndexFile = ".fsindex.json"

// FileEntry represents a single indexed file or directory.
type FileEntry struct {
	Path      string      `json:"path"`
	Name      string      `json:"name"`
	Ext       string      `json:"ext"`
	Size      int64       `json:"size"`
	ModTime   time.Time   `json:"modTime"`
	Mode      fs.FileMode `json:"mode"`
	IsDir     bool        `json:"isDir"`
	IsSymlink bool        `json:"isSymlink"`
	IsText    bool        `json:"isText,omitempty"`
	Checksum  string      `json:"checksum,omitempty"`
	IndexedAt time.Time   `json:"indexedAt"`
	Depth     int         `json:"depth"`
}

// DuplicateGroup holds files sharing the same checksum.
type DuplicateGroup struct {
	Checksum    string
	Files       []FileEntry
	WastedBytes int64
}
