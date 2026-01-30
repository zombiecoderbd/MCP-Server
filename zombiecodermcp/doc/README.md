# ZombieCoder MCP Server

> A comprehensive AI agent management platform with real-time monitoring, custom personalities, and Ollama integration.

## 🚀 Key Features

- **Real-time Agent Monitoring**: Track agent performance, activity, and execution metrics
- **Custom Agent Personalities**: Bengali Coding Assistant with "ভাইয়া" addressing, Girlfriend Coder with multi-language expertise
- **Ollama Integration**: Supports qwen2.5:1.5b and other local models
- **Dynamic Admin Panel**: Fully dynamic interface with real-time data
- **Embedding/Memory System**: Vector database for conversation history and memory management
- **Multi-Agent Support**: Create and manage multiple specialized agents

## 🛠️ Technology Stack

| Component | Technology |
|-----------|------------|
| **Backend** | Node.js with Express.js |
| **Database** | SQLite with custom schema |
| **Frontend** | HTML/CSS/JavaScript with Tailwind CSS |
| **AI Integration** | Ollama, LangChain |
| **Communication** | WebSocket and REST APIs |

## 📁 Project Structure

```
├── admin/                          # Dynamic admin panel pages
│   ├── agents.html               # Agent management interface
│   ├── agent-testing.html        # Agent testing environment  
│   ├── dashboard.html            # Performance dashboard
│   └── embedding.html            # Memory/embedding monitor
├── zombiecoder-mcp-server/         # Main server implementation
│   ├── database/                 # Database schema and management
│   ├── documentation/            # Internal documentation
│   ├── src/                      # Source code
│   │   ├── AdminAPI.js           # Admin API endpoints
│   │   ├── agents/               # Agent management
│   │   └── index.js              # Main server entry point
│   └── test/                     # Test files
├── doc/                          # Documentation files
└── amizombiecoder.md             # Agent specifications
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Ollama server
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/zombiecoderbd/MCP-Server.git
cd MCP-Server
```

2. **Install Dependencies**
```bash
npm install
```

3. **Start Ollama Server**
```bash
ollama serve
```

4. **Download Required Models**
```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text:latest
```

5. **Start the Server**
```bash
./run.sh
```

6. **Access Admin Panel**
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

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/agents` | GET | List all registered agents |
| `POST /api/agents/:id/execute` | POST | Execute agent with input |
| `GET /api/agents/performance` | GET | Performance metrics |
| `GET /api/embedding/stats` | GET | Embedding/memory statistics |
| `GET /api/agents/runtime/activity` | GET | Real-time activity monitoring |

## 📊 Admin Features

- **Real-time Monitoring**: Live agent status and performance metrics
- **Agent Testing**: Interactive testing environment with conversation history
- **Performance Dashboard**: Charts and metrics visualization
- **Memory Management**: Embedding and conversation history monitoring
- **Default Agent Selection**: Persistent agent preference setting

## 🤖 Customization Guide

### Adding New Agents
1. Register through the API: `POST /api/agents`
2. Define personality in the agent configuration
3. Set up proper model and tool configurations

### Extending Personalities
- Modify personality configurations in admin panel JavaScript
- Update response formatting functions
- Adjust addressing styles and communication patterns

## 🛡️ Security Measures

- Local-first architecture with no external dependencies
- Secure WebSocket connections
- Input validation and sanitization
- Agent isolation and resource management

## 📄 License

This project is licensed under the Local Freedom Protocol - allowing for local deployment and use while maintaining community contributions.

---

## 👨‍💻 Developed by ZombieCoder Team

**ZombieCoder MCP Server** - Where code speaks and AI assists! 🧟‍♂️💻

*Enhancing developer productivity through intelligent automation*
