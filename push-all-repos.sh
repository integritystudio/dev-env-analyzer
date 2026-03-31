#!/bin/bash

# Push all committed changes to GitHub
# Run this after authenticating with GitHub

cd /Users/alyshialedlie/code/ISInternal

echo "=========================================="
echo "Pushing all committed changes to GitHub"
echo "=========================================="
echo ""

REPOS=(
  "1mcpserver"
  "calendarmanager-perplexity-mcp"
  "discordmcp"
  "IntegrityMonitor"
  "linkedin-mcpserver"
  "mcp-oauth-gateway"
  "mcp-server-cloudflare"
  "porkbun-mcp-server"
  "RepoViz"
  "schema-org-mcp"
  "singlesitescraper-discordmcp"
  "sodapy"
  "tailscale-mcp-server"
  "temporal-mcp"
)

SUCCESS=0
FAILED=0
FAILED_REPOS=()

for repo in "${REPOS[@]}"; do
  if [ -d "$repo/.git" ]; then
    echo "Pushing $repo..."
    cd "$repo"

    if git push 2>&1; then
      echo "✓ Successfully pushed $repo"
      ((SUCCESS++))
    else
      echo "✗ Failed to push $repo"
      ((FAILED++))
      FAILED_REPOS+=("$repo")
    fi

    cd /Users/alyshialedlie/code/ISInternal
    echo ""
  fi
done

echo "=========================================="
echo "Summary:"
echo "  ✓ Successfully pushed: $SUCCESS repositories"
echo "  ✗ Failed to push: $FAILED repositories"
echo ""

if [ $FAILED -gt 0 ]; then
  echo "Failed repositories:"
  for repo in "${FAILED_REPOS[@]}"; do
    echo "  - $repo"
  done
  echo ""
  echo "You may need to:"
  echo "  1. Check your GitHub authentication"
  echo "  2. Verify repository access rights"
  echo "  3. Push these repositories manually"
fi

echo "=========================================="
