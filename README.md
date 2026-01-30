# ZombieCoder MCP Server

A comprehensive AI agent management platform with real-time monitoring, custom personalities, and Ollama integration.

## 🚀 Features

- **Real-time Agent Monitoring**: Track agent performance, activity, and execution metrics
- **Custom Agent Personalities**: Bengali Coding Assistant with "ভাইয়া" addressing, Girlfriend Coder with multi-language expertise
- **Ollama Integration**: Supports qwen2.5:1.5b and other local models
- **Dynamic Admin Panel**: Fully dynamic interface with real-time data
- **Embedding/Memory System**: Vector database for conversation history and memory management
- **Multi-Agent Support**: Create and manage multiple specialized agents

## 🛠️ Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: SQLite with custom schema
- **Frontend**: HTML/CSS/JavaScript with Tailwind CSS
- **AI Integration**: Ollama, LangChain
- **Communication**: WebSocket and REST APIs

## 📁 Directory Structure

```
├── admin/                    # Dynamic admin panel pages
│   ├── agents.html         # Agent management interface
│   ├── agent-testing.html  # Agent testing environment  
│   ├── dashboard.html      # Performance dashboard
│   └── embedding.html      # Memory/embedding monitor
├── zombiecoder-mcp-server/ # Main server implementation
│   ├── src/
│   │   ├── AdminAPI.js     # Admin API endpoints
│   │   ├── agents/         # Agent management
│   │   └── index.js        # Main server entry point
└── amizombiecoder.md       # Agent specifications
```

## 🚀 Quick Start

1. **Install Dependencies**
```bash
npm install
```

2. **Start Ollama Server**
```bash
ollama serve
```

3. **Download Required Models**
```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text:latest
```

4. **Start the Server**
```bash
./run.sh
```

5. **Access Admin Panel**
- Navigate to: http://localhost:3002
- WebSocket Port: 3003

## 🎯 Agent Personalities

### Bengali Coding Assistant (ZombieCoder.EditorAgent)
- Evidence-first intelligence approach
- "ভাইয়া" addressing style for Bengali users
- Structured response format with mandatory sections
- Multi-language code support

### Girlfriend Coder
- Playful yet professional personality
- Multi-language programming expertise (8+ languages)
- "ডারলিং" romantic addressing style
- Real-time code indexing capabilities

## 🔧 API Endpoints

- `GET /api/agents` - List all registered agents
- `POST /api/agents/:id/execute` - Execute agent with input
- `GET /api/agents/performance` - Performance metrics
- `GET /api/embedding/stats` - Embedding/memory statistics
- `GET /api/agents/runtime/activity` - Real-time activity monitoring

## 📊 Admin Features

- **Real-time Monitoring**: Live agent status and performance metrics
- **Agent Testing**: Interactive testing environment with conversation history
- **Performance Dashboard**: Charts and metrics visualization
- **Memory Management**: Embedding and conversation history monitoring
- **Default Agent Selection**: Persistent agent preference setting

## 🤖 Customization

### Adding New Agents
1. Register through the API: `POST /api/agents`
2. Define personality in the agent configuration
3. Set up proper model and tool configurations

### Extending Personalities
- Modify personality configurations in admin panel JavaScript
- Update response formatting functions
- Adjust addressing styles and communication patterns

## 🛡️ Security

- Local-first architecture with no external dependencies
- Secure WebSocket connections
- Input validation and sanitization
- Agent isolation and resource management

## 📄 License

This project is licensed under the Local Freedom Protocol - allowing for local deployment and use while maintaining community contributions.

---

**ZombieCoder MCP Server** - Where code speaks and AI assists! 🧟‍♂️💻