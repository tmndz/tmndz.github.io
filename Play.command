#!/bin/bash
# Move to the directory where this script is located
cd "$(dirname "$0")"

echo "------------------------------------------"
echo "🚀 Starting World of Districts..."
echo "------------------------------------------"

# Check for node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 Initializing dependencies... (First time only)"
    npm install
fi

# Build the client if dist doesn't exist
if [ ! -d "dist" ]; then
    echo "🏗️ Building game assets..."
    npm run build
fi

# Function to stop the server on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down..."
    kill $SERVER_PID
    exit
}
trap cleanup SIGINT SIGTERM

# Start the server
echo "🌐 Starting server at http://localhost:3000"
npm start &
SERVER_PID=$!

# Wait a moment for server to boot
sleep 2

# Open the browser
open "http://localhost:3000"

echo "✅ Game is running!"
echo "Press Ctrl+C to stop the server."

# Keep the script running to keep the server alive
wait $SERVER_PID
