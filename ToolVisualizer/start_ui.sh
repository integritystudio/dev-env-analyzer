#!/bin/bash

# ToolVisualizer - Dashboard Startup Script
# Starts a simple HTTP server to serve the visualization dashboard

cd "$(dirname "$0")/public"

echo "=========================================="
echo "  ToolVisualizer Dashboard"
echo "=========================================="
echo ""
echo "Starting HTTP server on http://localhost:3000"
echo "Press Ctrl+C to stop the server"
echo ""
echo "Opening browser in 2 seconds..."
echo ""

# Wait a moment then open browser
(sleep 2 && open http://localhost:3000) &

# Start Python HTTP server
python3 -m http.server 3000
