const express = require('express');
const cors = require('cors');
const path = require('path');
const WebSocket = require('ws');

class AdminAPI {
    constructor(databaseManager, logger) {
        this.db = databaseManager;
        this.logger = logger;
        this.app = express();
        this.server = null;
        this.wss = null;
        this.port = process.env.ADMIN_PORT || 3002;
        
        // CPU monitoring variables
        this.lastCpuUsage = process.cpuUsage();
        this.lastTime = process.hrtime();
        this.currentCpuPercent = 0;
        
        this.setupMiddleware();
        this.setupRoutes();
        this.startCpuMonitoring();
    }

    setupMiddleware() {
        // Enable CORS for admin panel
        this.app.use(cors());
        
        // Parse JSON bodies
        this.app.use(express.json());
        
        // Parse URL-encoded bodies
        this.app.use(express.urlencoded({ extended: true }));
        
        // Serve static files from admin directory
        this.app.use('/admin', express.static(path.join(__dirname, '../../admin')));
        
        // Serve admin index page
        this.app.get('/admin', (req, res) => {
            res.sendFile(path.join(__dirname, '../../admin/index.html'));
        });
        
        // Logging middleware
        this.app.use((req, res, next) => {
            const startTime = Date.now();
            res.on('finish', async () => {
                const duration = Date.now() - startTime;
                await this.logger.logRequest(
                    req.method,
                    req.path,
                    JSON.stringify(req.body),
                    JSON.stringify({ statusCode: res.statusCode }),
                    res.statusCode >= 400 ? 'error' : 'success',
                    duration,
                    req.ip,
                    req.get('User-Agent')
                );
            });
            next();
        });
    }

    setupRoutes() {
        // Health check endpoint
        this.app.get('/api/health', (req, res) => {
            res.json({
                status: 'ok',
                timestamp: new Date().toISOString(),
                service: 'zombiecoder-admin-api'
            });
        });

        // Dashboard data endpoints
        this.app.get('/api/dashboard/stats', async (req, res) => {
            try {
                const requestStats = await this.db.getRequestStats();
                const connectionStats = await this.db.getConnectionStats();
                const operationStats = await this.getOperationStats();
                const logStats = await this.getLogStats();
                
                res.json({
                    requestStats,
                    connectionStats,
                    operationStats,
                    logStats,
                    serverInfo: {
                        uptime: process.uptime(),
                        memoryUsage: process.memoryUsage(),
                        cpuUsage: this.currentCpuPercent,
                        pid: process.pid
                    }
                });
            } catch (error) {
                await this.logger.error('Failed to get dashboard stats', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve statistics' });
            }
        });

        // Logs endpoints
        this.app.get('/api/logs', async (req, res) => {
            try {
                const limit = parseInt(req.query.limit) || 100;
                const level = req.query.level;
                const component = req.query.component;
                
                let query = 'SELECT * FROM logs ORDER BY timestamp DESC LIMIT ?';
                let params = [limit];
                
                if (level) {
                    query = 'SELECT * FROM logs WHERE level = ? ORDER BY timestamp DESC LIMIT ?';
                    params = [level, limit];
                }
                
                if (component) {
                    query = 'SELECT * FROM logs WHERE component = ? ORDER BY timestamp DESC LIMIT ?';
                    params = [component, limit];
                }
                
                if (level && component) {
                    query = 'SELECT * FROM logs WHERE level = ? AND component = ? ORDER BY timestamp DESC LIMIT ?';
                    params = [level, component, limit];
                }
                
                const logs = await this.db.all(query, params);
                res.json(logs);
            } catch (error) {
                await this.logger.error('Failed to get logs', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve logs' });
            }
        });

        // MCP Operations endpoints
        this.app.get('/api/operations', async (req, res) => {
            try {
                const limit = parseInt(req.query.limit) || 50;
                const operations = await this.db.getRecentOperations(limit);
                res.json(operations);
            } catch (error) {
                await this.logger.error('Failed to get operations', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve operations' });
            }
        });

        // Requests endpoints
        this.app.get('/api/requests', async (req, res) => {
            try {
                const limit = parseInt(req.query.limit) || 100;
                const requests = await this.db.all(
                    'SELECT * FROM requests ORDER BY timestamp DESC LIMIT ?', 
                    [limit]
                );
                res.json(requests);
            } catch (error) {
                await this.logger.error('Failed to get requests', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve requests' });
            }
        });

        // Connections endpoints
        this.app.get('/api/connections', async (req, res) => {
            try {
                const limit = parseInt(req.query.limit) || 100;
                const connections = await this.db.all(
                    'SELECT * FROM connections ORDER BY timestamp DESC LIMIT ?', 
                    [limit]
                );
                res.json(connections);
            } catch (error) {
                await this.logger.error('Failed to get connections', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve connections' });
            }
        });
        
        // Real-time connection status endpoint
        this.app.get('/api/connections/status', async (req, res) => {
            try {
                // Get connection status from MCP server
                const connectionStatus = this.mcpServer ? this.mcpServer.getConnectionStatus() : {
                    totalConnections: 0,
                    activeConnections: 0,
                    inactiveConnections: 0,
                    connections: []
                };
                
                res.json({
                    realtime: connectionStatus,
                    stored: await this.db.all('SELECT * FROM connections ORDER BY timestamp DESC LIMIT 50')
                });
            } catch (error) {
                await this.logger.error('Failed to get connection status', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve connection status' });
            }
        });

        // Admin settings endpoints
        this.app.get('/api/settings', async (req, res) => {
            try {
                const settings = await this.db.all('SELECT * FROM admin_settings');
                const settingsObj = {};
                settings.forEach(setting => {
                    settingsObj[setting.setting_key] = setting.setting_value;
                });
                res.json(settingsObj);
            } catch (error) {
                await this.logger.error('Failed to get settings', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve settings' });
            }
        });

        this.app.post('/api/settings', async (req, res) => {
            try {
                const { key, value, description } = req.body;
                
                if (!key || value === undefined) {
                    return res.status(400).json({ error: 'Key and value are required' });
                }
                
                await this.db.setAdminSetting(key, value, description);
                await this.logger.info('Admin setting updated', { key, value }, 'admin-api');
                
                res.json({ success: true, message: 'Setting updated successfully' });
            } catch (error) {
                await this.logger.error('Failed to update setting', { error: error.message });
                res.status(500).json({ error: 'Failed to update setting' });
            }
        });

        // Cleanup endpoints
        this.app.post('/api/cleanup/logs', async (req, res) => {
            try {
                const days = parseInt(req.body.days) || 30;
                const deletedCount = await this.logger.cleanupOldLogs(days);
                res.json({ 
                    success: true, 
                    message: `Cleaned up ${deletedCount} old log entries`,
                    deletedCount 
                });
            } catch (error) {
                await this.logger.error('Failed to cleanup logs', { error: error.message });
                res.status(500).json({ error: 'Failed to cleanup logs' });
            }
        });

        // Agent management endpoints
        this.app.get('/api/agents', async (req, res) => {
            try {
                const filters = {};
                if (req.query.type) filters.type = req.query.type;
                if (req.query.active !== undefined) filters.isActive = req.query.active === 'true';
                
                const agents = await this.db.getAgents(filters);
                res.json(agents);
            } catch (error) {
                await this.logger.error('Failed to get agents', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve agents' });
            }
        });

        this.app.get('/api/agents/:id', async (req, res) => {
            try {
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                res.json(agent);
            } catch (error) {
                await this.logger.error('Failed to get agent', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve agent' });
            }
        });

        this.app.post('/api/agents', async (req, res) => {
            try {
                const { name, type, description, config } = req.body;
                
                if (!name || !type) {
                    return res.status(400).json({ error: 'Name and type are required' });
                }
                
                await this.db.registerAgent(name, type, description || '', config || {});
                await this.logger.info('Agent registered', { name, type }, 'admin-api');
                
                res.json({ success: true, message: 'Agent registered successfully' });
            } catch (error) {
                await this.logger.error('Failed to register agent', { error: error.message });
                res.status(500).json({ error: 'Failed to register agent' });
            }
        });

        this.app.put('/api/agents/:id', async (req, res) => {
            try {
                const { name, type, description, config } = req.body;
                
                if (!name || !type) {
                    return res.status(400).json({ error: 'Name and type are required' });
                }
                
                await this.db.updateAgent(req.params.id, name, type, description || '', config || {});
                await this.logger.info('Agent updated', { id: req.params.id, name, type }, 'admin-api');
                
                res.json({ success: true, message: 'Agent updated successfully' });
            } catch (error) {
                await this.logger.error('Failed to update agent', { error: error.message });
                res.status(500).json({ error: 'Failed to update agent' });
            }
        });

        this.app.delete('/api/agents/:id', async (req, res) => {
            try {
                await this.db.deleteAgent(req.params.id);
                await this.logger.info('Agent deleted', { id: req.params.id }, 'admin-api');
                
                res.json({ success: true, message: 'Agent deleted successfully' });
            } catch (error) {
                await this.logger.error('Failed to delete agent', { error: error.message });
                res.status(500).json({ error: 'Failed to delete agent' });
            }
        });

        // Agent execution monitoring endpoints
        this.app.get('/api/agents/:id/executions', async (req, res) => {
            try {
                const executions = await this.db.getAgentExecutions(req.params.id, parseInt(req.query.limit) || 50);
                res.json(executions);
            } catch (error) {
                await this.logger.error('Failed to get agent executions', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve agent executions' });
            }
        });

        this.app.get('/api/agents/executions/recent', async (req, res) => {
            try {
                const executions = await this.db.getRecentAgentExecutions(parseInt(req.query.limit) || 50);
                res.json(executions);
            } catch (error) {
                await this.logger.error('Failed to get recent agent executions', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve recent agent executions' });
            }
        });

        // Agent monitoring metrics endpoints
        this.app.get('/api/agents/:id/metrics', async (req, res) => {
            try {
                const metricName = req.query.metric;
                const hours = parseInt(req.query.hours) || 24;
                const metrics = await this.db.getAgentMetrics(req.params.id, metricName, hours);
                
                res.json(metrics);
            } catch (error) {
                await this.logger.error('Failed to get agent metrics', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve agent metrics' });
            }
        });

        // === NEW AGENT TESTING ENDPOINTS ===
        
        // Get agent tools
        this.app.get('/api/agents/:id/tools', async (req, res) => {
            try {
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Return mock tools for now - would integrate with actual agent tools
                const tools = [
                    {
                        name: 'analyze-code',
                        description: 'Analyze code for potential issues and improvements',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                code: { type: 'string', description: 'Code to analyze' },
                                language: { type: 'string', description: 'Programming language' }
                            },
                            required: ['code']
                        }
                    },
                    {
                        name: 'generate-documentation',
                        description: 'Generate documentation for code',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                code: { type: 'string', description: 'Code to document' },
                                format: { type: 'string', enum: ['markdown', 'html'], description: 'Output format' }
                            },
                            required: ['code']
                        }
                    }
                ];
                
                res.json(tools);
            } catch (error) {
                await this.logger.error('Failed to get agent tools', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve agent tools' });
            }
        });

        // Test agent conversation
        this.app.post('/api/agents/:id/chat', async (req, res) => {
            try {
                const { message, model, temperature, conversationId } = req.body;
                
                if (!message) {
                    return res.status(400).json({ error: 'Message is required' });
                }
                
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Simulate agent response
                const startTime = Date.now();
                await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
                
                const response = {
                    response: `This is a simulated response to: "${message}"`,
                    model: model || 'GPT-4',
                    temperature: temperature || 0.7,
                    tokensUsed: Math.floor(message.length / 4) + 20,
                    executionTime: Date.now() - startTime,
                    conversationId: conversationId || `conv_${Date.now()}`
                };
                
                // Record in runtime monitor if available
                if (this.mcpServer && this.mcpServer.agentRuntimeMonitor) {
                    await this.mcpServer.agentRuntimeMonitor.recordAgentActivity(
                        agent.id, 
                        'conversation', 
                        {
                            message: message,
                            messageType: 'user',
                            conversationId: response.conversationId,
                            model: response.model,
                            tokensUsed: response.tokensUsed,
                            executionTime: response.executionTime,
                            success: true
                        }
                    );
                }
                
                res.json(response);
            } catch (error) {
                await this.logger.error('Failed to test agent conversation', { error: error.message });
                res.status(500).json({ error: 'Failed to test agent conversation' });
            }
        });

        // Test individual tool
        this.app.post('/api/agents/:id/execute-tool', async (req, res) => {
            try {
                const { toolName, parameters } = req.body;
                
                if (!toolName) {
                    return res.status(400).json({ error: 'Tool name is required' });
                }
                
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Simulate tool execution
                const startTime = Date.now();
                await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
                
                const result = {
                    toolName: toolName,
                    parameters: parameters,
                    result: {
                        output: `Executed ${toolName} with parameters: ${JSON.stringify(parameters)}`
                    },
                    success: true,
                    executionTime: Date.now() - startTime,
                    timestamp: new Date().toISOString()
                };
                
                // Record in runtime monitor
                if (this.mcpServer && this.mcpServer.agentRuntimeMonitor) {
                    await this.mcpServer.agentRuntimeMonitor.recordAgentActivity(
                        agent.id,
                        'tool_execution',
                        {
                            toolName: toolName,
                            parameters: parameters,
                            result: result.result,
                            executionTime: result.executionTime,
                            success: true
                        }
                    );
                }
                
                res.json(result);
            } catch (error) {
                await this.logger.error('Failed to execute agent tool', { error: error.message });
                res.status(500).json({ error: 'Failed to execute agent tool' });
            }
        });

        // Test all tools (bulk)
        this.app.post('/api/agents/:id/test-tools', async (req, res) => {
            try {
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Get tools
                const tools = [
                    { name: 'analyze-code', parameters: { code: 'console.log("hello");', language: 'javascript' } },
                    { name: 'generate-documentation', parameters: { code: 'function add(a,b) { return a+b; }', format: 'markdown' } }
                ];
                
                const results = [];
                const startTime = Date.now();
                
                // Execute all tools
                for (const tool of tools) {
                    try {
                        await new Promise(resolve => setTimeout(resolve, 200));
                        
                        const result = {
                            toolName: tool.name,
                            parameters: tool.parameters,
                            result: {
                                output: `Bulk test: Executed ${tool.name}`
                            },
                            success: true,
                            executionTime: 200 + Math.random() * 100
                        };
                        
                        results.push(result);
                    } catch (error) {
                        results.push({
                            toolName: tool.name,
                            parameters: tool.parameters,
                            result: null,
                            success: false,
                            error: error.message,
                            executionTime: 0
                        });
                    }
                }
                
                const response = {
                    totalTests: tools.length,
                    successfulTests: results.filter(r => r.success).length,
                    failedTests: results.filter(r => !r.success).length,
                    results: results,
                    totalTime: Date.now() - startTime,
                    timestamp: new Date().toISOString()
                };
                
                res.json(response);
            } catch (error) {
                await this.logger.error('Failed to test agent tools', { error: error.message });
                res.status(500).json({ error: 'Failed to test agent tools' });
            }
        });

        // Clear agent memory/conversation
        this.app.post('/api/agents/:id/clear-memory', async (req, res) => {
            try {
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Clear conversation history in database
                await this.db.run(
                    'DELETE FROM agent_conversation_history WHERE agent_id = ?',
                    [agent.id]
                );
                
                await this.logger.info('Agent memory cleared', { agentId: agent.id }, 'admin-api');
                
                res.json({
                    success: true,
                    message: 'Agent memory cleared successfully',
                    agentId: agent.id
                });
            } catch (error) {
                await this.logger.error('Failed to clear agent memory', { error: error.message });
                res.status(500).json({ error: 'Failed to clear agent memory' });
            }
        });

        // Get conversation history
        this.app.get('/api/agents/:id/conversation/:conversationId', async (req, res) => {
            try {
                const agent = await this.db.getAgent(req.params.id);
                if (!agent) {
                    return res.status(404).json({ error: 'Agent not found' });
                }
                
                // Get conversation history
                const history = await this.db.all(
                    'SELECT * FROM agent_conversation_history WHERE agent_id = ? AND conversation_id = ? ORDER BY timestamp ASC',
                    [agent.id, req.params.conversationId]
                );
                
                res.json(history);
            } catch (error) {
                await this.logger.error('Failed to get conversation history', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve conversation history' });
            }
        });

        // Get real-time runtime activity
        this.app.get('/api/agents/runtime/activity', async (req, res) => {
            try {
                // Get from runtime monitor if available
                let activity = [];
                if (this.mcpServer && this.mcpServer.agentRuntimeMonitor) {
                    const limit = parseInt(req.query.limit) || 50;
                    activity = await this.mcpServer.agentRuntimeMonitor.getRecentActivity(limit);
                } else {
                    // Fallback to database
                    activity = await this.db.all(
                        'SELECT ara.*, a.name as agent_name FROM agent_runtime_activity ara JOIN agents a ON ara.agent_id = a.id ORDER BY ara.timestamp DESC LIMIT 50'
                    );
                }
                
                res.json(activity);
            } catch (error) {
                await this.logger.error('Failed to get runtime activity', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve runtime activity' });
            }
        });

        // Get performance metrics
        this.app.get('/api/agents/performance', async (req, res) => {
            try {
                const agentId = req.query.agentId;
                const hours = parseInt(req.query.hours) || 24;
                
                // Debug logging
                console.log('Performance API called with agentId:', agentId, 'hours:', hours);
                
                // Check if agents exist
                const allAgents = await this.db.all('SELECT id, name FROM agents');
                console.log('Available agents:', allAgents);
                
                let metrics;
                if (agentId) {
                    // Get specific agent metrics
                    console.log('Querying for specific agent:', agentId);
                    metrics = await this.db.all(
                        'SELECT * FROM agent_performance_metrics WHERE agent_id = ? AND timestamp > datetime(?, ?) ORDER BY timestamp DESC',
                        [agentId, 'now', `-${hours} hours`]
                    );
                    console.log('Specific agent metrics found:', metrics.length);
                } else {
                    // Get all agents metrics
                    console.log('Querying for all agents metrics');
                    try {
                        metrics = await this.db.all(
                            'SELECT apm.*, a.name as agent_name FROM agent_performance_metrics apm JOIN agents a ON apm.agent_id = a.id WHERE apm.timestamp > datetime(?, ?) ORDER BY apm.timestamp DESC',
                            ['now', `-${hours} hours`]
                        );
                        console.log('All agents metrics found:', metrics.length);
                    } catch (joinError) {
                        console.log('Join query failed, trying simple query:', joinError.message);
                        // Fallback to simple query without join
                        metrics = await this.db.all(
                            'SELECT * FROM agent_performance_metrics WHERE timestamp > datetime(?, ?) ORDER BY timestamp DESC',
                            ['now', `-${hours} hours`]
                        );
                        console.log('Simple query results:', metrics.length);
                    }
                }
                
                res.json(metrics);
            } catch (error) {
                console.error('Performance API Error:', error);
                await this.logger.error('Failed to get performance metrics', { error: error.message });
                res.status(500).json({ error: 'Failed to retrieve performance metrics: ' + error.message });
            }
        });

        // === END NEW ENDPOINTS ===

    }

    async getOperationStats() {
        try {
            const totalOps = await this.db.get('SELECT COUNT(*) as count FROM mcp_operations');
            const successfulOps = await this.db.get('SELECT COUNT(*) as count FROM mcp_operations WHERE success = 1');
            const failedOps = await this.db.get('SELECT COUNT(*) as count FROM mcp_operations WHERE success = 0');
            const avgExecutionTime = await this.db.get('SELECT AVG(execution_time) as avg_time FROM mcp_operations WHERE execution_time IS NOT NULL');
            
            return {
                total: totalOps.count,
                successful: successfulOps.count,
                failed: failedOps.count,
                successRate: totalOps.count > 0 ? (successfulOps.count / totalOps.count * 100).toFixed(2) : 0,
                averageExecutionTime: avgExecutionTime.avg_time || 0
            };
        } catch (error) {
            await this.logger.error('Failed to get operation stats', { error: error.message });
            return { total: 0, successful: 0, failed: 0, successRate: 0, averageExecutionTime: 0 };
        }
    }

    async getLogStats() {
        try {
            const totalLogs = await this.db.get('SELECT COUNT(*) as count FROM logs');
            const errorLogs = await this.db.get('SELECT COUNT(*) as count FROM logs WHERE level = "error"');
            const warningLogs = await this.db.get('SELECT COUNT(*) as count FROM logs WHERE level = "warn"');
            
            return {
                total: totalLogs.count,
                errors: errorLogs.count,
                warnings: warningLogs.count,
                errorRate: totalLogs.count > 0 ? (errorLogs.count / totalLogs.count * 100).toFixed(2) : 0
            };
        } catch (error) {
            await this.logger.error('Failed to get log stats', { error: error.message });
            return { total: 0, errors: 0, warnings: 0, errorRate: 0 };
        }
    }

    async start() {
        return new Promise((resolve, reject) => {
            this.server = this.app.listen(this.port, () => {
                console.log(`📊 Admin API server listening on port ${this.port}`);
                
                // Setup WebSocket server
                this.wss = new WebSocket.Server({ server: this.server });
                
                this.wss.on('connection', (ws) => {
                    console.log('🔌 WebSocket client connected');
                    
                    // Send initial status
                    this.sendAgentStatus(ws);
                    
                    // Handle messages from client
                    ws.on('message', async (message) => {
                        try {
                            const data = JSON.parse(message);
                            console.log('Received WebSocket message:', data);
                            
                            // Handle different message types
                            switch(data.type) {
                                case 'get_status':
                                    await this.sendAgentStatus(ws);
                                    break;
                                case 'refresh_agents':
                                    await this.sendAgentList(ws);
                                    break;
                            }
                        } catch (error) {
                            console.error('Error processing WebSocket message:', error);
                            ws.send(JSON.stringify({
                                type: 'error',
                                message: 'Invalid message format'
                            }));
                        }
                    });
                    
                    ws.on('close', () => {
                        console.log('🔌 WebSocket client disconnected');
                    });
                });
                
                resolve();
            });
            
            this.server.on('error', (error) => {
                console.error('❌ Admin API server failed to start:', error);
                reject(error);
            });
        });
    }

    async sendAgentStatus(ws) {
        try {
            const agents = await this.db.all('SELECT * FROM agents');
            const activeAgents = agents.filter(agent => agent.is_active).length;
            const executions = await this.db.all('SELECT COUNT(*) as count FROM agent_executions');
            
            ws.send(JSON.stringify({
                type: 'agent_status',
                payload: {
                    total_agents: agents.length,
                    active_agents: activeAgents,
                    executions: executions[0].count
                }
            }));
        } catch (error) {
            console.error('Error sending agent status:', error);
        }
    }
    
    async sendAgentList(ws) {
        try {
            const agents = await this.db.all('SELECT * FROM agents');
            ws.send(JSON.stringify({
                type: 'agent_list',
                payload: agents
            }));
        } catch (error) {
            console.error('Error sending agent list:', error);
        }
    }
    
    async stop() {
        return new Promise((resolve) => {
            if (this.server) {
                this.server.close(() => {
                    console.log('🛑 Admin API server stopped');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }
    
    // CPU monitoring method
    startCpuMonitoring() {
        setInterval(() => {
            try {
                const currentUsage = process.cpuUsage();
                const currentTime = process.hrtime();
                
                // Calculate time difference in microseconds
                const timeDiff = (currentTime[0] - this.lastTime[0]) * 1000000 + 
                               (currentTime[1] - this.lastTime[1]) / 1000;
                
                // Calculate CPU usage difference
                const userDiff = currentUsage.user - this.lastCpuUsage.user;
                const systemDiff = currentUsage.system - this.lastCpuUsage.system;
                const totalCpuDiff = userDiff + systemDiff;
                
                // Calculate CPU percentage (0-100)
                if (timeDiff > 0) {
                    this.currentCpuPercent = Math.min(100, Math.max(0, (totalCpuDiff / timeDiff) * 100));
                }
                
                // Update last values
                this.lastCpuUsage = currentUsage;
                this.lastTime = currentTime;
                
            } catch (error) {
                console.error('Error in CPU monitoring:', error);
                this.currentCpuPercent = 0;
            }
        }, 2000); // Update every 2 seconds
    }
}

module.exports = AdminAPI;