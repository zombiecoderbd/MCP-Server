#!/bin/bash

# Deep System Testing Script for ZombieCoder MCP Server
# This script performs comprehensive testing and verification

echo "🔍 Deep System Testing for ZombieCoder MCP Server"
echo "================================================"

# Test 1: Check if server is actually running
echo "1. Checking server process status..."
if pgrep -f "node src/index.js" > /dev/null; then
    echo "✅ Server process is running"
    SERVER_PID=$(pgrep -f "node src/index.js")
    echo "   PID: $SERVER_PID"
else
    echo "❌ Server process is NOT running"
fi

# Test 2: Check port availability and what's using them
echo -e "\n2. Port status analysis..."
echo "Port 3001:"
lsof -i :3001 2>/dev/null || echo "   Not in use"
echo "Port 3002:"
lsof -i :3002 2>/dev/null || echo "   Not in use" 
echo "Port 3003:"
lsof -i :3003 2>/dev/null || echo "   Not in use"

# Test 3: Test actual API endpoints
echo -e "\n3. API Endpoint Testing..."

# Test health endpoint
echo "Testing /api/health:"
curl -s -m 5 http://localhost:3002/api/health 2>/dev/null || echo "❌ Failed to reach health endpoint"

# Test dashboard stats
echo -e "\nTesting /api/dashboard/stats:"
curl -s -m 5 http://localhost:3002/api/dashboard/stats 2>/dev/null || echo "❌ Failed to reach dashboard stats"

# Test agents endpoint
echo -e "\nTesting /api/agents:"
curl -s -m 5 http://localhost:3002/api/agents 2>/dev/null || echo "❌ Failed to reach agents endpoint"

# Test connections status
echo -e "\nTesting /api/connections/status:"
curl -s -m 5 http://localhost:3002/api/connections/status 2>/dev/null || echo "❌ Failed to reach connections status"

# Test logs endpoint
echo -e "\nTesting /api/logs:"
curl -s -m 5 http://localhost:3002/api/logs 2>/dev/null || echo "❌ Failed to reach logs endpoint"

# Test performance metrics (the problematic endpoint)
echo -e "\nTesting /api/agents/performance:"
curl -s -m 5 http://localhost:3002/api/agents/performance 2>/dev/null || echo "❌ Failed to reach performance metrics"

# Test 4: Database integrity check
echo -e "\n4. Database Integrity Check..."
DB_PATH="/home/sahon/mcp-server/zombiecoder-mcp-server/database/zombiecoder.db"

if [ -f "$DB_PATH" ]; then
    echo "✅ Database file exists"
    # Check if success column exists in agent_executions table
    COLUMN_CHECK=$(sqlite3 "$DB_PATH" "PRAGMA table_info(agent_executions);" | grep -c "success")
    if [ "$COLUMN_CHECK" -gt 0 ]; then
        echo "✅ 'success' column exists in agent_executions table"
    else
        echo "❌ 'success' column MISSING from agent_executions table"
    fi
    
    # Check table structure
    echo "Database tables:"
    sqlite3 "$DB_PATH" ".tables"
else
    echo "❌ Database file not found"
fi

# Test 5: Admin panel accessibility
echo -e "\n5. Admin Panel Accessibility..."
# This would require a browser to test properly, but we can check if files exist
ADMIN_DIR="/home/sahon/mcp-server/admin"
if [ -d "$ADMIN_DIR" ]; then
    echo "✅ Admin directory exists"
    echo "Admin files found:"
    ls -la "$ADMIN_DIR"/*.html 2>/dev/null | head -5
else
    echo "❌ Admin directory not found"
fi

# Test 6: Log file analysis
echo -e "\n6. Recent Log Analysis..."
LOG_FILE="/home/sahon/mcp-server/zombiecoder-mcp-server/logs/combined.log"
if [ -f "$LOG_FILE" ]; then
    echo "Recent log entries (last 10 lines):"
    tail -10 "$LOG_FILE"
else
    echo "Log file not found"
fi

# Test 7: Performance metrics collection verification
echo -e "\n7. Performance Metrics Verification..."
# Check if performance metrics are being collected in database
if [ -f "$DB_PATH" ]; then
    METRIC_COUNT=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM performance_metrics;" 2>/dev/null)
    if [ -n "$METRIC_COUNT" ]; then
        echo "Performance metrics count: $METRIC_COUNT"
        if [ "$METRIC_COUNT" -gt 0 ]; then
            echo "✅ Performance metrics are being collected"
        else
            echo "⚠️  No performance metrics found"
        fi
    else
        echo "❌ Cannot query performance metrics table"
    fi
fi

# Test 8: Agent monitoring verification
echo -e "\n8. Agent Monitoring Verification..."
if [ -f "$DB_PATH" ]; then
    AGENT_COUNT=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM agents;" 2>/dev/null)
    if [ -n "$AGENT_COUNT" ]; then
        echo "Registered agents: $AGENT_COUNT"
        
        ACTIVE_AGENT_COUNT=$(sqlite3 "$DB_PATH" "SELECT COUNT(*) FROM agents WHERE is_active = 1;" 2>/dev/null)
        echo "Active agents: $ACTIVE_AGENT_COUNT"
    fi
fi

echo -e "\n📋 Testing Complete"
echo "=================="
echo "Please review the results above for actual system status."