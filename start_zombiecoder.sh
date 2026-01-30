#!/bin/bash

# ZombieCoder MCP Server Auto-Startup Script with Editor Socket Support
# এই স্ক্রিপ্ট দিয়ে সবকিছু অটোমেটিক চালু হবে

SCRIPT_VERSION="2.0.0"
SCRIPT_DATE="2026-01-29"

function print_header() {
    echo "🚀 ZombieCoder MCP Server Startup Script v$SCRIPT_VERSION"
    echo "📅 Last Updated: $SCRIPT_DATE"
    echo "==========================================="
}

function check_prerequisites() {
    # Check if running from correct directory
    if [ ! -d "/home/sahon/mcp-server" ]; then
        echo "❌ Error: Please run this script from /home/sahon/mcp-server directory"
        exit 1
    fi
    
    # Navigate to server directory
    cd /home/sahon/mcp-server/zombiecoder-mcp-server
    
    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js not found. Please install Node.js first."
        exit 1
    fi
    
    echo "✅ Node.js found: $(node --version)"
    
    # Check if npm is installed
    if ! command -v npm &> /dev/null; then
        echo "❌ npm not found. Please install npm first."
        exit 1
    fi
    
    echo "✅ npm found: $(npm --version)"
}

function install_dependencies() {
    # Install dependencies if node_modules doesn't exist
    if [ ! -d "node_modules" ]; then
        echo "📦 Installing dependencies..."
        npm install
        if [ $? -ne 0 ]; then
            echo "❌ Failed to install dependencies"
            exit 1
        fi
        echo "✅ Dependencies installed successfully"
    else
        echo "✅ Dependencies already installed"
    fi
}

function initialize_database() {
    # Check if database exists, if not initialize it
    if [ ! -f "database/zombiecoder.db" ]; then
        echo "🗄️  Initializing database..."
        mkdir -p database
        # Create empty database file
        touch database/zombiecoder.db
        echo "✅ Database initialized"
    else
        echo "✅ Database already exists"
    fi
}

function kill_existing_processes() {
    echo "🔌 Checking for existing processes..."
    
    # Check and kill processes on port 3002 (Admin API)
    if lsof -i :3002 &> /dev/null; then
        echo "⚠️  Killing existing process on port 3002 (Admin API)..." 
        lsof -ti :3002 | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
    
    # Check and kill processes on port 3003 (WebSocket Server)
    if lsof -i :3003 &> /dev/null; then
        echo "⚠️  Killing existing process on port 3003 (WebSocket Server)..." 
        lsof -ti :3003 | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
    
    # Kill any existing zombie processes
    if pgrep -f "zombiecoder" &> /dev/null; then
        echo "⚠️  Killing existing ZombieCoder processes..." 
        pkill -f "zombiecoder" 2>/dev/null || true
        sleep 3
    fi
    
    echo "✅ Port cleanup completed"
}

function start_server() {
    echo "🚀 Starting ZombieCoder MCP Server..."
    
    # Start the server in background
    nohup npm start > /tmp/zombiecoder-server.log 2>&1 &
    
    # Store the process ID
    SERVER_PID=$!
    echo $SERVER_PID > /tmp/zombiecoder-server.pid
    
    # Wait for server to start
    echo "⏳ Waiting for server to initialize..."
    sleep 8  # Increased wait time for all services
    
    # Check if server is running
    if curl -s http://localhost:3002/api/health &> /dev/null; then
        echo "✅ Main server started successfully!"
    else
        echo "❌ Main server failed to start. Check logs:"
        echo "   tail -f /tmp/zombiecoder-server.log"
        exit 1
    fi
    
    # Check WebSocket server
    if curl -s http://localhost:3003 &> /dev/null; then
        echo "✅ WebSocket server is running"
    else
        echo "⚠️  WebSocket server may not be responding"
    fi
}

function setup_default_agent() {
    echo "🤖 Setting up default agent..."
    
    # Check if agent already exists
    if curl -s http://localhost:3002/api/agents | grep -q "Bengali Coding Assistant"; then
        echo "✅ Default agent already exists"
        return
    fi
    
    # Create default agent
    curl -s -X POST http://localhost:3002/api/agents \
      -H "Content-Type: application/json" \
      -d '{
        "name": "Bengali Coding Assistant",
        "type": "langchain",
        "description": "A specialized coding assistant with Bengali language capabilities and programming expertise",
        "config": {
          "model": "gpt-4",
          "temperature": 0.7,
          "persona": "You are an expert Bengali coding assistant who helps developers write clean, efficient code. You explain concepts in both English and Bengali, provide detailed examples, and follow best practices. Your personality is helpful, patient, and encouraging.",
          "tools": ["code_analysis", "documentation_generator", "debug_helper"]
        }
      }' &> /dev/null
    
    if [ $? -eq 0 ]; then
        echo "✅ Default agent created successfully"
    else
        echo "⚠️  Default agent creation may have failed"
    fi
}

function open_admin_panel() {
    # Open admin panel in browser (if available)
    if command -v xdg-open &> /dev/null; then
        echo "🌐 Opening admin panels..."
        xdg-open http://localhost:3002/admin/ 2>/dev/null &
        sleep 1
        xdg-open http://localhost:3002/admin/agents-realtime.html 2>/dev/null &
        sleep 1
        xdg-open http://localhost:3002/admin/agent-testing-realtime.html 2>/dev/null &
    elif command -v open &> /dev/null; then
        echo "🌐 Opening admin panels..."
        open http://localhost:3002/admin/ 2>/dev/null &
        sleep 1
        open http://localhost:3002/admin/agents-realtime.html 2>/dev/null &
        sleep 1
        open http://localhost:3002/admin/agent-testing-realtime.html 2>/dev/null &
    fi
}

function display_status() {
    echo ""
    echo "🎉 ZombieCoder MCP Server Setup Complete!"
    echo "========================================="
    echo "✅ Server PID: $(cat /tmp/zombiecoder-server.pid 2>/dev/null || echo "N/A")"
    echo "✅ Admin Panel: http://localhost:3002/admin/"
    echo "✅ Real-time Agents: http://localhost:3002/admin/agents-realtime.html"
    echo "✅ Agent Testing: http://localhost:3002/admin/agent-testing-realtime.html"
    echo "✅ API Health: http://localhost:3002/api/health"
    echo "✅ WebSocket Server: http://localhost:3003"
    echo "✅ Logs: tail -f /tmp/zombiecoder-server.log"
    echo "✅ Stop Server: ./stop_zombiecoder.sh"
    echo ""
    echo "📋 Quick Commands:"
    echo "  Check status: curl http://localhost:3002/api/health"
    echo "  View agents: curl http://localhost:3002/api/agents"
    echo "  View logs: curl http://localhost:3002/api/logs?limit=10"
    echo "  WebSocket test: curl http://localhost:3003"
    echo "  Stop server: ./stop_zombiecoder.sh"
    echo ""
    echo "🔧 Enhanced Features Available:"
    echo "  - Real-time agent monitoring"
    echo "  - WebSocket communication"
    echo "  - Agent testing environment"
    echo "  - Performance metrics"
    echo "  - Editor socket integration"
}

function create_stop_script() {
    # Create a stop script for convenience
    cat > /home/sahon/mcp-server/stop_zombiecoder.sh << 'EOF'
#!/bin/bash

# Stop ZombieCoder MCP Server

echo "🛑 Stopping ZombieCoder MCP Server..."

# Kill main server process
if [ -f /tmp/zombiecoder-server.pid ]; then
    SERVER_PID=$(cat /tmp/zombiecoder-server.pid)
    if kill -0 $SERVER_PID 2>/dev/null; then
        kill $SERVER_PID
        echo "✅ Main server stopped (PID: $SERVER_PID)"
    else
        echo "⚠️  Server process not running"
    fi
    rm -f /tmp/zombiecoder-server.pid
else
    echo "⚠️  No server PID file found"
fi

# Kill any remaining processes
pkill -f "zombiecoder" 2>/dev/null || true

# Kill processes on ports
lsof -ti :3002 | xargs kill -9 2>/dev/null || true
lsof -ti :3003 | xargs kill -9 2>/dev/null || true

echo "✅ All ZombieCoder processes stopped"
EOF

    chmod +x /home/sahon/mcp-server/stop_zombiecoder.sh
    echo "✅ Stop script created: /home/sahon/mcp-server/stop_zombiecoder.sh"
}

function follow_logs() {
    if [ "$1" = "--follow-logs" ]; then
        echo ""
        echo "📋 Following server logs (Press Ctrl+C to stop following):"
        tail -f /tmp/zombiecoder-server.log
    fi
}

# Main execution flow
print_header
check_prerequisites
install_dependencies
initialize_database
kill_existing_processes
start_server
setup_default_agent
open_admin_panel
create_stop_script
display_status
follow_logs "$1"