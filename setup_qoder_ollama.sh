#!/bin/bash

# Qoder MCP with Ollama Setup Script
# This script helps configure your local Ollama installation with Qoder MCP capabilities

echo "🚀 Starting Qoder MCP with Ollama Setup"
echo "======================================"

# Check if Ollama is installed and running
echo "1. Checking Ollama installation..."
if command -v ollama &> /dev/null; then
    echo "✅ Ollama is installed"
    OLLAMA_VERSION=$(ollama --version 2>/dev/null | head -n1)
    echo "   Version: $OLLAMA_VERSION"
else
    echo "❌ Ollama not found. Please install Ollama first:"
    echo "   curl -fsSL https://ollama.com/install.sh | sh"
    exit 1
fi

# Check if Ollama service is running
echo "2. Checking Ollama service status..."
if pgrep -f "ollama" > /dev/null; then
    echo "✅ Ollama service is running"
else
    echo "⚠️  Ollama service not running. Starting service..."
    ollama serve &
    sleep 5
fi

# List available models
echo "3. Checking available models..."
AVAILABLE_MODELS=$(ollama list 2>/dev/null)
if [ -n "$AVAILABLE_MODELS" ]; then
    echo "✅ Available models:"
    echo "$AVAILABLE_MODELS"
else
    echo "⚠️  No models found. Installing recommended models..."
    echo "   Installing Llama 3.2 (3B) for coding..."
    ollama pull llama3.2
    echo "   Installing embedding model..."
    ollama pull nomic-embed-text
fi

# Check Qoder installation
echo "4. Checking Qoder installation..."
if command -v qoder &> /dev/null; then
    echo "✅ Qoder is installed"
    QODER_VERSION=$(qoder --version 2>/dev/null)
    echo "   Version: $QODER_VERSION"
else
    echo "⚠️  Qoder not found. You can download it from: https://qoder.com/download"
fi

# Install MCP servers
echo "5. Installing essential MCP servers..."
npm list -g @modelcontextprotocol/server-github >/dev/null 2>&1 || npm install -g @modelcontextprotocol/server-github
npm list -g @modelcontextprotocol/server-postgres >/dev/null 2>&1 || npm install -g @modelcontextprotocol/server-postgres
npm list -g @modelcontextprotocol/server-file >/dev/null 2>&1 || npm install -g @modelcontextprotocol/server-file
npm list -g @modelcontextprotocol/server-browser >/dev/null 2>&1 || npm install -g @modelcontextprotocol/server-browser

echo "6. Creating MCP configuration file..."
cat > ~/.qoder/mcp-config.json << EOF
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-github"
      ],
      "env": {
        "GITHUB_TOKEN": "your_github_token_here"
      }
    },
    "postgres": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://localhost/your_database"
      ]
    },
    "file-system": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-file"
      ]
    },
    "browser": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-browser"
      ]
    }
  }
}
EOF

echo "7. Testing Ollama connection..."
TEST_RESPONSE=$(echo '{"model": "llama3.2", "prompt": "Hello, test response"}' | curl -s -X POST http://localhost:11434/api/generate -d @- 2>/dev/null | head -n1)
if [ -n "$TEST_RESPONSE" ]; then
    echo "✅ Ollama API is responding correctly"
else
    echo "❌ Unable to connect to Ollama API"
    echo "   Make sure Ollama is running: ollama serve"
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo "Next steps:"
echo "1. Open Qoder IDE"
echo "2. Go to Settings → MCP"
echo "3. Load the configuration from ~/.qoder/mcp-config.json"
echo "4. Test the connection to your MCP servers"
echo "5. Switch to Agent mode and try: 'Help me understand this codebase'"
echo ""
echo "💡 Pro Tips:"
echo "- Use smaller models (3B-7B) for faster responses during development"
echo "- Keep your embedding models loaded for better code understanding"
echo "- Start with simple tasks before moving to complex autonomous operations"
echo "- Monitor system resources during intensive AI operations"