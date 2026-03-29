package indexer

import (
	"crypto/sha256"
	"encoding/hex"
	"io"
	"net/http"
	"os"
)

// computeChecksum returns the hex-encoded SHA-256 of a file's contents.
func computeChecksum(path string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

const sniffLen = 512

// isTextFile returns true if the file appears to be a text file.
// It reads up to 512 bytes and uses net/http content detection.
func isTextFile(path string) bool {
	f, err := os.Open(path)
	if err != nil {
		return false
	}
	defer f.Close()
	buf := make([]byte, sniffLen)
	n, err := f.Read(buf)
	if err != nil && n == 0 {
		return false
	}
	buf = buf[:n]
	// Null byte → binary.
	for _, b := range buf {
		if b == 0 {
			return false
		}
	}
	ct := http.DetectContentType(buf)
	switch {
	case len(ct) >= 4 && ct[:4] == "text":
		return true
	case ct == "application/json",
		ct == "application/xml",
		ct == "application/javascript":
		return true
	default:
		return false
	}
}
