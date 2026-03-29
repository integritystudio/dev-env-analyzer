#!/usr/bin/env bash

index() {
  local dirname=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -d) dirname="$2"; shift 2 ;;
      *) shift ;;
    esac
  done
  fsindex index "$dirname" --checksum --content --workers 8
}

# fsindex index /some/dir --incremental --checksum --content
# fsindex search "name:*.go AND size:>1KB"
# fsindex search "(ext:.ts OR ext:.tsx) AND NOT path:*/node_modules/*"
# fsindex search "content:TODO AND type:text"
# fsindex search "date:>2024-01-01 AND size:>10MB"
# fsindex search "perm:executable AND NOT type:dir"
index_dupes() {
  local all=false
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --all) all=true; shift ;;
      *) shift ;;
    esac
  done
  if $all; then
    fsindex dupes
  else
    fsindex dupes --min-size 1048576
  fi
}
# fsindex export --format csv --output results.csv
# fsindex export --format json --query "ext:.go"
# fsindex stats
