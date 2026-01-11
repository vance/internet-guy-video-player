#!/bin/bash

# Start both API server and web client

echo "Starting Internet Guy Video Player..."

cleanup() {
    echo "Stopping services..."
    kill $API_PID $WEB_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start API server
cd api-server && npm run dev &
API_PID=$!

# Start web client
cd ../web-client && npm run dev &
WEB_PID=$!

echo ""
echo "Services starting..."
echo "  API Server:     http://localhost:3000"
echo "  Streaming WS:   ws://localhost:3001"
echo "  Streaming HTTP: http://localhost:3001"
echo "  Web Client:     http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all services"

wait
