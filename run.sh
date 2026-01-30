#!/bin/bash

# ZombieCoder MCP Server Runner Script
# This script kills existing processes on ports 3002 and 3003, then starts the server

echo "🚀 ZombieCoder MCP Server Starter"
echo "================================="

# Function to kill processes on specific ports
kill_port_processes() {
    local port=$1
    local processes=$(lsof -ti :$port)
    
    if [ ! -z "$processes" ]; then
        echo "⚠️  Killing processes on port $port..."
        kill -9 $processes 2>/dev/null
        sleep 2
        
        # Verify processes are killed
        local remaining=$(lsof -ti :$port)
        if [ -z "$remaining" ]; then
            echo "✅ Port $port is now free"
        else
            echo "❌ Failed to free port $port"
            return 1
        fi
    else
        echo "✅ Port $port is already free"
    fi
    return 0
}

# Kill processes on ports 3002 and 3003
echo "🔄 Freeing up ports..."
kill_port_processes 3002
kill_port_processes 3003

# Change to server directory
cd /home/sahon/mcp-server/zombiecoder-mcp-server

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi

# Check if npm packages are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing npm dependencies..."
    npm install
fi

# Start the server
echo "🚀 Starting ZombieCoder MCP Server..."
echo "====================================="

# Start server in background and capture PID
npm start & 
SERVER_PID=$!

# Save PID to file for later management
echo $SERVER_PID > /tmp/zombiecoder_server.pid

echo "✅ Server started with PID: $SERVER_PID"
echo "📊 Admin Panel: http://localhost:3002"
echo "🔌 WebSocket Port: 3003"
echo "📝 Logs will be displayed below (Ctrl+C to stop):"
echo "==============================================="

# Wait a moment for server to initialize
sleep 3

# Check if server is running
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Server is running successfully!"
    echo ""
    echo "🎯 You can now:"
    echo "   - Visit Admin Panel: http://localhost:3002"
    echo "   - Check WebSocket connections on port 3003"
    echo "   - Monitor logs in real-time above"
    echo ""
    echo "🛑 To stop the server: kill $SERVER_PID"
    echo "   Or run: pkill -f 'node src/index.js'"
else
    echo "❌ Server failed to start"
    exit 1
fi

# Keep script running to show logs
wait $SERVER_PID