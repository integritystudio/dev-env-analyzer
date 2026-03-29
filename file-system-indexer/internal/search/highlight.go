package search

import (
	"fmt"
	"strings"
)

const (
	ansiReset  = "\033[0m"
	ansiBold   = "\033[1m"
	ansiCyan   = "\033[36m"
	ansiYellow = "\033[33m"
	ansiGreen  = "\033[32m"
	ansiRed    = "\033[31m"
)

// HighlightMatch wraps the first occurrence of term in text with ANSI bold+yellow.
func HighlightMatch(text, term string) string {
	if term == "" {
		return text
	}
	idx := strings.Index(strings.ToLower(text), strings.ToLower(term))
	if idx < 0 {
		return text
	}
	return text[:idx] +
		ansiBold + ansiYellow + text[idx:idx+len(term)] + ansiReset +
		text[idx+len(term):]
}

// HighlightAll replaces all occurrences of term in text.
func HighlightAll(text, term string) string {
	if term == "" {
		return text
	}
	lower := strings.ToLower(text)
	termLower := strings.ToLower(term)
	var sb strings.Builder
	pos := 0
	for {
		idx := strings.Index(lower[pos:], termLower)
		if idx < 0 {
			sb.WriteString(text[pos:])
			break
		}
		abs := pos + idx
		sb.WriteString(text[pos:abs])
		sb.WriteString(ansiBold + ansiYellow)
		sb.WriteString(text[abs : abs+len(term)])
		sb.WriteString(ansiReset)
		pos = abs + len(term)
	}
	return sb.String()
}

// Cyan wraps s in cyan ANSI codes.
func Cyan(s string) string { return ansiCyan + s + ansiReset }

// Bold wraps s in bold ANSI codes.
func Bold(s string) string { return ansiBold + s + ansiReset }

// Green wraps s in green ANSI codes.
func Green(s string) string { return ansiGreen + s + ansiReset }

// Red wraps s in red ANSI codes.
func Red(s string) string { return ansiRed + s + ansiReset }

// Yellow wraps s in yellow ANSI codes.
func Yellow(s string) string { return ansiYellow + s + ansiReset }

// FormatSize returns a human-readable file size.
func FormatSize(b int64) string {
	const unit = 1024
	if b < unit {
		return fmt.Sprintf("%d B", b)
	}
	div, exp := int64(unit), 0
	for n := b / unit; n >= unit; n /= unit {
		div *= unit
		exp++
	}
	return fmt.Sprintf("%.1f %cB", float64(b)/float64(div), "KMGTPE"[exp])
}
