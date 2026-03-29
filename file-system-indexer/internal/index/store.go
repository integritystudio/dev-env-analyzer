package index

import (
	"encoding/json"
	"fmt"
	"os"
	"sort"
	"time"
)

// Store is the persistent index of all scanned files.
type Store struct {
	Root      string               `json:"root"`
	CreatedAt time.Time            `json:"createdAt"`
	UpdatedAt time.Time            `json:"updatedAt"`
	Entries   map[string]FileEntry `json:"entries"`
}

// New creates an empty store for the given root path.
func New(root string) *Store {
	return &Store{
		Root:      root,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
		Entries:   make(map[string]FileEntry),
	}
}

// Load reads an existing index from disk.
func Load(path string) (*Store, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read index: %w", err)
	}
	var s Store
	if err := json.Unmarshal(data, &s); err != nil {
		return nil, fmt.Errorf("parse index: %w", err)
	}
	return &s, nil
}

// Save writes the index to disk atomically.
func (s *Store) Save(path string) error {
	s.UpdatedAt = time.Now()
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return fmt.Errorf("marshal index: %w", err)
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return fmt.Errorf("write index: %w", err)
	}
	return os.Rename(tmp, path)
}

// FindDuplicates groups non-directory entries by checksum.
func (s *Store) FindDuplicates() []DuplicateGroup {
	byChecksum := make(map[string][]FileEntry)
	for _, e := range s.Entries {
		if e.Checksum != "" && !e.IsDir {
			byChecksum[e.Checksum] = append(byChecksum[e.Checksum], e)
		}
	}
	groups := make([]DuplicateGroup, 0)
	for checksum, files := range byChecksum {
		if len(files) < 2 {
			continue
		}
		sort.Slice(files, func(i, j int) bool { return files[i].Path < files[j].Path })
		wasted := int64(len(files)-1) * files[0].Size
		groups = append(groups, DuplicateGroup{
			Checksum:    checksum,
			Files:       files,
			WastedBytes: wasted,
		})
	}
	sort.Slice(groups, func(i, j int) bool {
		return groups[i].WastedBytes > groups[j].WastedBytes
	})
	return groups
}

// Stats returns summary statistics for the store.
func (s *Store) Stats() StoreStats {
	var st StoreStats
	byChecksum := make(map[string]bool)
	for _, e := range s.Entries {
		if e.IsDir {
			st.Dirs++
			continue
		}
		st.Files++
		st.TotalSize += e.Size
		if e.IsText {
			st.TextFiles++
		}
		if e.Checksum != "" {
			if byChecksum[e.Checksum] {
				st.DuplicateFiles++
			}
			byChecksum[e.Checksum] = true
		}
	}
	return st
}

// StoreStats summarizes index contents.
type StoreStats struct {
	Files          int64
	Dirs           int64
	TotalSize      int64
	TextFiles      int64
	DuplicateFiles int64
}
