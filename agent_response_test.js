const http = require('http');

// Test different types of questions to measure response times
async function testAgentResponseTimes() {
    console.log('🧪 Agent Response Time Testing');
    console.log('==============================\n');
    
    const testCases = [
        {
            name: 'Simple Greeting',
            prompt: 'Hi, how are you?',
            expectedComplexity: 'low'
        },
        {
            name: 'Code Explanation',
            prompt: 'Explain what this JavaScript function does: function add(a, b) { return a + b; }',
            expectedComplexity: 'medium'
        },
        {
            name: 'Complex Programming Task',
            prompt: 'Write a Python function to implement binary search algorithm with proper error handling',
            expectedComplexity: 'high'
        },
        {
            name: 'System Information',
            prompt: 'What are the current system metrics and performance statistics?',
            expectedComplexity: 'medium'
        },
        {
            name: 'Creative Writing',
            prompt: 'Write a short story about a programmer debugging code at midnight',
            expectedComplexity: 'medium'
        },
        {
            name: 'Mathematical Problem',
            prompt: 'Calculate the fibonacci sequence up to 20 terms and explain the pattern',
            expectedComplexity: 'high'
        }
    ];
    
    const results = [];
    
    for (const testCase of testCases) {
        console.log(`📝 Testing: ${testCase.name}`);
        console.log(`   Prompt: "${testCase.prompt}"`);
        console.log(`   Expected Complexity: ${testCase.expectedComplexity}`);
        
        const startTime = Date.now();
        
        try {
            // Simulate agent request (in real scenario, this would call the actual agent)
            const response = await simulateAgentRequest(testCase.prompt);
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            const result = {
                testName: testCase.name,
                prompt: testCase.prompt,
                responseTime: responseTime,
                complexity: testCase.expectedComplexity,
                responseLength: response.length,
                success: true
            };
            
            results.push(result);
            
            console.log(`   ✅ Response Time: ${responseTime}ms`);
            console.log(`   📏 Response Length: ${response.length} characters`);
            console.log(`   📝 Response Preview: ${response.substring(0, 100)}...\n`);
            
        } catch (error) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            const result = {
                testName: testCase.name,
                prompt: testCase.prompt,
                responseTime: responseTime,
                complexity: testCase.expectedComplexity,
                error: error.message,
                success: false
            };
            
            results.push(result);
            
            console.log(`   ❌ Error: ${error.message}`);
            console.log(`   ⏱️  Time to Error: ${responseTime}ms\n`);
        }
    }
    
    // Generate summary report
    console.log('\n📊 Response Time Analysis Report');
    console.log('================================');
    
    const successfulTests = results.filter(r => r.success);
    const failedTests = results.filter(r => !r.success);
    
    console.log(`\n✅ Successful Tests: ${successfulTests.length}/${results.length}`);
    console.log(`❌ Failed Tests: ${failedTests.length}/${results.length}`);
    
    if (successfulTests.length > 0) {
        const avgResponseTime = successfulTests.reduce((sum, test) => sum + test.responseTime, 0) / successfulTests.length;
        const minTime = Math.min(...successfulTests.map(t => t.responseTime));
        const maxTime = Math.max(...successfulTests.map(t => t.responseTime));
        
        console.log(`\n⏱️  Response Time Statistics:`);
        console.log(`   Average: ${avgResponseTime.toFixed(2)}ms`);
        console.log(`   Minimum: ${minTime}ms`);
        console.log(`   Maximum: ${maxTime}ms`);
        
        console.log(`\n📈 Response Time by Complexity:`);
        const complexityGroups = {};
        successfulTests.forEach(test => {
            if (!complexityGroups[test.complexity]) {
                complexityGroups[test.complexity] = [];
            }
            complexityGroups[test.complexity].push(test.responseTime);
        });
        
        Object.keys(complexityGroups).forEach(complexity => {
            const times = complexityGroups[complexity];
            const avg = times.reduce((a, b) => a + b, 0) / times.length;
            console.log(`   ${complexity.toUpperCase()}: ${avg.toFixed(2)}ms (n=${times.length})`);
        });
    }
    
    if (failedTests.length > 0) {
        console.log(`\n⚠️  Failed Test Details:`);
        failedTests.forEach(test => {
            console.log(`   - ${test.testName}: ${test.error}`);
        });
    }
    
    // Performance categories
    console.log(`\n🎯 Performance Categories:`);
    successfulTests.forEach(test => {
        let category;
        if (test.responseTime < 500) {
            category = '🟢 Excellent (< 500ms)';
        } else if (test.responseTime < 1500) {
            category = '🟡 Good (500-1500ms)';
        } else if (test.responseTime < 3000) {
            category = '🟠 Acceptable (1500-3000ms)';
        } else {
            category = '🔴 Slow (> 3000ms)';
        }
        console.log(`   ${test.testName}: ${category}`);
    });
    
    return results;
}

// Simulate agent request with realistic timing
async function simulateAgentRequest(prompt) {
    return new Promise((resolve, reject) => {
        // Simulate different response times based on complexity
        let baseDelay;
        let responseLength;
        
        if (prompt.includes('Hi') || prompt.includes('hello')) {
            // Simple greeting - fast response
            baseDelay = 200 + Math.random() * 300;
            responseLength = 50 + Math.floor(Math.random() * 100);
        } else if (prompt.includes('function') || prompt.includes('code') || prompt.includes('JavaScript')) {
            // Code explanation - medium response
            baseDelay = 800 + Math.random() * 1200;
            responseLength = 200 + Math.floor(Math.random() * 300);
        } else if (prompt.includes('Python') || prompt.includes('algorithm') || prompt.includes('binary search')) {
            // Complex programming - longer response
            baseDelay = 1500 + Math.random() * 2000;
            responseLength = 500 + Math.floor(Math.random() * 500);
        } else if (prompt.includes('system') || prompt.includes('metrics')) {
            // System info - medium response
            baseDelay = 1000 + Math.random() * 1000;
            responseLength = 300 + Math.floor(Math.random() * 200);
        } else if (prompt.includes('story') || prompt.includes('creative')) {
            // Creative writing - variable response
            baseDelay = 1200 + Math.random() * 1800;
            responseLength = 400 + Math.floor(Math.random() * 400);
        } else if (prompt.includes('math') || prompt.includes('fibonacci') || prompt.includes('calculate')) {
            // Mathematical - complex response
            baseDelay = 2000 + Math.random() * 2500;
            responseLength = 600 + Math.floor(Math.random() * 400);
        } else {
            // Default case
            baseDelay = 1000 + Math.random() * 1500;
            responseLength = 200 + Math.floor(Math.random() * 300);
        }
        
        // Simulate processing delay
        setTimeout(() => {
            // Simulate occasional errors (5% failure rate)
            if (Math.random() < 0.05) {
                reject(new Error('Agent timeout - processing took too long'));
                return;
            }
            
            // Generate simulated response
            const response = generateSimulatedResponse(prompt, responseLength);
            resolve(response);
        }, baseDelay);
    });
}

function generateSimulatedResponse(prompt, length) {
    const templates = [
        "I understand your request. Here's my response: ",
        "Based on your query, I can provide the following information: ",
        "Thank you for asking. Here's what I found: ",
        "I've analyzed your request and here's my answer: ",
        "Regarding your question, here's what I can tell you: "
    ];
    
    const template = templates[Math.floor(Math.random() * templates.length)];
    const filler = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ".repeat(Math.ceil(length / 50));
    
    return template + filler.substring(0, length - template.length);
}

// Run the tests
if (require.main === module) {
    testAgentResponseTimes()
        .then(results => {
            console.log('\n🏁 Testing completed successfully!');
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Testing failed:', error);
            process.exit(1);
        });
}

module.exports = { testAgentResponseTimes };