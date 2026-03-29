package search

import (
	"fmt"
	"path/filepath"
	"strconv"
	"strings"
	"time"
	"unicode"

	"fsindex/internal/index"
)

// --- Token types ---

type tokenKind int

const (
	tokWord tokenKind = iota
	tokQuoted
	tokAnd
	tokOr
	tokNot
	tokLParen
	tokRParen
	tokColon
	tokEOF
)

type token struct {
	kind tokenKind
	val  string
}

// --- Lexer ---

type lexer struct {
	input []rune
	pos   int
}

func lex(input string) []token {
	l := &lexer{input: []rune(input)}
	var tokens []token
	for {
		t := l.next()
		tokens = append(tokens, t)
		if t.kind == tokEOF {
			break
		}
	}
	return tokens
}

func (l *lexer) next() token {
	for l.pos < len(l.input) && unicode.IsSpace(l.input[l.pos]) {
		l.pos++
	}
	if l.pos >= len(l.input) {
		return token{kind: tokEOF}
	}
	ch := l.input[l.pos]
	switch ch {
	case '(':
		l.pos++
		return token{kind: tokLParen, val: "("}
	case ')':
		l.pos++
		return token{kind: tokRParen, val: ")"}
	case ':':
		l.pos++
		return token{kind: tokColon, val: ":"}
	case '"':
		return l.readQuoted()
	default:
		return l.readWord()
	}
}

func (l *lexer) readQuoted() token {
	l.pos++ // skip opening "
	var sb strings.Builder
	for l.pos < len(l.input) && l.input[l.pos] != '"' {
		sb.WriteRune(l.input[l.pos])
		l.pos++
	}
	if l.pos < len(l.input) {
		l.pos++ // skip closing "
	}
	return token{kind: tokQuoted, val: sb.String()}
}

func (l *lexer) readWord() token {
	var sb strings.Builder
	for l.pos < len(l.input) {
		ch := l.input[l.pos]
		if unicode.IsSpace(ch) || ch == '(' || ch == ')' || ch == '"' {
			break
		}
		// Stop at colon only if next char is not a colon (avoid consuming field:)
		if ch == ':' {
			break
		}
		sb.WriteRune(ch)
		l.pos++
	}
	word := sb.String()
	switch strings.ToUpper(word) {
	case "AND":
		return token{kind: tokAnd, val: word}
	case "OR":
		return token{kind: tokOr, val: word}
	case "NOT":
		return token{kind: tokNot, val: word}
	}
	return token{kind: tokWord, val: word}
}

// --- AST nodes ---

// Query is evaluated against a FileEntry.
// readContent is called lazily only when a content: filter is present.
type Query interface {
	Match(e index.FileEntry, readContent func() string) bool
	String() string
}

type andQuery struct{ left, right Query }
type orQuery struct{ left, right Query }
type notQuery struct{ child Query }

func (q *andQuery) Match(e index.FileEntry, rc func() string) bool {
	return q.left.Match(e, rc) && q.right.Match(e, rc)
}
func (q *andQuery) String() string { return fmt.Sprintf("(%s AND %s)", q.left, q.right) }

func (q *orQuery) Match(e index.FileEntry, rc func() string) bool {
	return q.left.Match(e, rc) || q.right.Match(e, rc)
}
func (q *orQuery) String() string { return fmt.Sprintf("(%s OR %s)", q.left, q.right) }

func (q *notQuery) Match(e index.FileEntry, rc func() string) bool {
	return !q.child.Match(e, rc)
}
func (q *notQuery) String() string { return fmt.Sprintf("NOT %s", q.child) }

// termQuery matches the file name (or full path) against a pattern.
type termQuery struct{ pattern string }

func (q *termQuery) Match(e index.FileEntry, _ func() string) bool {
	matched, _ := filepath.Match(strings.ToLower(q.pattern), strings.ToLower(e.Name))
	if matched {
		return true
	}
	return strings.Contains(strings.ToLower(e.Name), strings.ToLower(q.pattern))
}
func (q *termQuery) String() string { return q.pattern }

// fieldQuery matches a specific field with an optional operator.
type fieldQuery struct {
	field string
	op    string // "", ">", "<", ">=", "<="
	value string
}

func (q *fieldQuery) String() string {
	return fmt.Sprintf("%s:%s%s", q.field, q.op, q.value)
}

func (q *fieldQuery) Match(e index.FileEntry, readContent func() string) bool {
	switch q.field {
	case "name":
		return matchGlob(q.value, e.Name)
	case "path":
		return matchGlob(q.value, e.Path)
	case "ext":
		ext := strings.TrimPrefix(q.value, ".")
		return strings.ToLower(e.Ext) == "."+strings.ToLower(ext) ||
			strings.ToLower(e.Ext) == strings.ToLower(q.value)
	case "type":
		switch strings.ToLower(q.value) {
		case "dir", "directory":
			return e.IsDir
		case "file":
			return !e.IsDir
		case "text":
			return e.IsText
		case "binary":
			return !e.IsText && !e.IsDir
		case "symlink":
			return e.IsSymlink
		}
	case "size":
		return matchSize(q.op, q.value, e.Size)
	case "date", "modified":
		return matchDate(q.op, q.value, e.ModTime)
	case "perm":
		return matchPerm(q.value, e)
	case "content":
		if readContent == nil {
			return false
		}
		content := readContent()
		return strings.Contains(strings.ToLower(content), strings.ToLower(q.value))
	case "checksum", "sha256":
		return strings.EqualFold(e.Checksum, q.value)
	}
	return false
}

func matchGlob(pattern, value string) bool {
	pattern = strings.ToLower(pattern)
	value = strings.ToLower(value)
	matched, _ := filepath.Match(pattern, value)
	if matched {
		return true
	}
	// Also try substring if no glob chars.
	if !strings.ContainsAny(pattern, "*?[") {
		return strings.Contains(value, pattern)
	}
	// Match against base name when pattern has no path separator.
	if !strings.Contains(pattern, string(filepath.Separator)) {
		base := filepath.Base(value)
		matched, _ = filepath.Match(pattern, base)
		return matched
	}
	return false
}

func matchSize(op, value string, size int64) bool {
	// Support ranges: "1KB-10MB"
	if strings.Contains(value, "-") {
		parts := strings.SplitN(value, "-", 2)
		lo, err1 := parseSize(parts[0])
		hi, err2 := parseSize(parts[1])
		if err1 != nil || err2 != nil {
			return false
		}
		return size >= lo && size <= hi
	}
	target, err := parseSize(value)
	if err != nil {
		return false
	}
	return compareInt(op, size, target)
}

func parseSize(s string) (int64, error) {
	s = strings.TrimSpace(strings.ToUpper(s))
	multipliers := map[string]int64{
		"B": 1, "KB": 1024, "MB": 1024 * 1024, "GB": 1024 * 1024 * 1024,
		"TB": 1024 * 1024 * 1024 * 1024,
	}
	for suffix, mult := range multipliers {
		if strings.HasSuffix(s, suffix) {
			n, err := strconv.ParseFloat(strings.TrimSuffix(s, suffix), 64)
			if err != nil {
				return 0, err
			}
			return int64(n * float64(mult)), nil
		}
	}
	return strconv.ParseInt(s, 10, 64)
}

func matchDate(op, value string, t time.Time) bool {
	layouts := []string{"2006-01-02", "2006-01-02T15:04:05", time.RFC3339}
	var target time.Time
	var err error
	for _, layout := range layouts {
		target, err = time.Parse(layout, value)
		if err == nil {
			break
		}
	}
	if err != nil {
		return false
	}
	return compareTime(op, t, target)
}

func matchPerm(value string, e index.FileEntry) bool {
	switch strings.ToLower(value) {
	case "executable", "exec", "x":
		return e.Mode&0o111 != 0
	case "readonly", "ro":
		return e.Mode&0o222 == 0
	case "writable", "rw":
		return e.Mode&0o200 != 0
	}
	// Octal mode string.
	target, err := strconv.ParseUint(value, 8, 32)
	if err != nil {
		return false
	}
	return uint32(e.Mode.Perm()) == uint32(target)
}

func compareInt(op string, a, b int64) bool {
	switch op {
	case ">":
		return a > b
	case "<":
		return a < b
	case ">=":
		return a >= b
	case "<=":
		return a <= b
	default:
		return a == b
	}
}

func compareTime(op string, a, b time.Time) bool {
	switch op {
	case ">":
		return a.After(b)
	case "<":
		return a.Before(b)
	case ">=":
		return !a.Before(b)
	case "<=":
		return !a.After(b)
	default:
		return a.Equal(b)
	}
}

// --- Parser ---

// Parse compiles a query string into an evaluable Query.
func Parse(input string) (Query, error) {
	tokens := lex(input)
	p := &parser{tokens: tokens}
	q, err := p.parseExpr()
	if err != nil {
		return nil, err
	}
	if p.peek().kind != tokEOF {
		return nil, fmt.Errorf("unexpected token: %q", p.peek().val)
	}
	return q, nil
}

type parser struct {
	tokens []token
	pos    int
}

func (p *parser) peek() token {
	if p.pos >= len(p.tokens) {
		return token{kind: tokEOF}
	}
	return p.tokens[p.pos]
}

func (p *parser) consume() token {
	t := p.peek()
	p.pos++
	return t
}

// parseExpr handles OR (lowest precedence).
func (p *parser) parseExpr() (Query, error) {
	left, err := p.parseAnd()
	if err != nil {
		return nil, err
	}
	for p.peek().kind == tokOr {
		p.consume()
		right, err := p.parseAnd()
		if err != nil {
			return nil, err
		}
		left = &orQuery{left: left, right: right}
	}
	return left, nil
}

// parseAnd handles AND (implicit or explicit).
func (p *parser) parseAnd() (Query, error) {
	left, err := p.parseNot()
	if err != nil {
		return nil, err
	}
	for {
		pk := p.peek().kind
		// Explicit AND or implicit AND (two consecutive terms).
		if pk == tokAnd {
			p.consume()
		} else if pk == tokWord || pk == tokQuoted || pk == tokNot || pk == tokLParen {
			// implicit AND
		} else {
			break
		}
		right, err := p.parseNot()
		if err != nil {
			return nil, err
		}
		left = &andQuery{left: left, right: right}
	}
	return left, nil
}

// parseNot handles NOT.
func (p *parser) parseNot() (Query, error) {
	if p.peek().kind == tokNot {
		p.consume()
		child, err := p.parsePrimary()
		if err != nil {
			return nil, err
		}
		return &notQuery{child: child}, nil
	}
	return p.parsePrimary()
}

// parsePrimary handles parens, field filters, and bare terms.
func (p *parser) parsePrimary() (Query, error) {
	t := p.peek()
	switch t.kind {
	case tokLParen:
		p.consume()
		q, err := p.parseExpr()
		if err != nil {
			return nil, err
		}
		if p.peek().kind != tokRParen {
			return nil, fmt.Errorf("expected closing ')'")
		}
		p.consume()
		return q, nil

	case tokQuoted:
		p.consume()
		return &termQuery{pattern: t.val}, nil

	case tokWord:
		// Check if next token is COLON → field filter.
		if p.pos+1 < len(p.tokens) && p.tokens[p.pos+1].kind == tokColon {
			return p.parseFieldFilter()
		}
		p.consume()
		return &termQuery{pattern: t.val}, nil

	default:
		return nil, fmt.Errorf("unexpected token %q", t.val)
	}
}

func (p *parser) parseFieldFilter() (Query, error) {
	fieldTok := p.consume() // field name
	p.consume()             // colon

	// Parse optional operator prefix.
	op := ""
	if p.peek().kind == tokWord {
		val := p.peek().val
		for _, candidate := range []string{">=", "<=", ">", "<"} {
			if strings.HasPrefix(val, candidate) {
				op = candidate
				p.tokens[p.pos].val = strings.TrimPrefix(val, candidate)
				break
			}
		}
	}

	// Parse value (quoted or word).
	var value string
	switch p.peek().kind {
	case tokQuoted:
		value = p.consume().val
	case tokWord:
		value = p.consume().val
	default:
		return nil, fmt.Errorf("expected value after %s:", fieldTok.val)
	}

	return &fieldQuery{field: strings.ToLower(fieldTok.val), op: op, value: value}, nil
}
