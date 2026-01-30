> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# MCP

Model Context Protocol (MCP) extends Qoder's capabilities by enabling seamless integration with external systems and data sources. This topic covers the core concepts, supported transport types, configuration steps, and practical use cases for MCP.

## What is MCP?

[MCP](https://modelcontextprotocol.io/introduction) is an open protocol that standardizes how applications provide context and tools to large language models (LLMs). By exposing functionality through a consistent interface, MCP allows LLMs to interact with external systems—such as APIs, databases, and local tools—in a structured and secure way.

### Why use MCP

MCP enables Qoder Agent to connect with a wide range of external systems and data sources via standardized interfaces. This enhances the agent's ability to:

* Retrieve real-time information
* Perform actions in external systems
* Process structured or unstructured data

It supports personalized workflows and empowers developers to build more intelligent, context-aware AI assistants.

### How it works

MCP servers expose their capabilities (such as functions and data access) through the MCP protocol. Qoder discovers and invokes these capabilities based on user input and tool metadata.

Qoder supports two standard transport types:

* **Standard Input/Output (STDIO)**
  * Communication occurs through stdin/stdout streams.
  * Ideal for local tools and command-line integrations.
  * Requires local environment setup—best suited for professional developers.
* **Server-Sent Events (SSE)**
  * Uses HTTP POST for client-to-server requests and event streams for server-to-client responses.
  * Hosted remotely—easy to configure and use.
  * Highly recommended for beginners and quick prototyping.
  * Also supports Streamable HTTP

> **Note:** MCP servers are only supported in Agent mode, and you can use a maximum of 10 MCP servers simultaneously.

## Configure MCP servers

### Open MCP settings

1. In the upper-right corner of your Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` (macOS) or `Ctrl` `Shift` `,` (Windows)), and select **Qoder Settings**.
2. In the left-side navigation pane, click **MCP**.

### Option 1: Connect your own MCP server

1. On the **My Servers** tab, click **+ Add** in the upper-right corner.

2. In the JSON file that appears, add your server details:

   * Name
   * Transport type (STDIO, SSE)
   * Command and arguments (for STDIO)
   * Endpoint URL (for SSE or Streamable HTTP)

   > **Note:** for Streamable HTTP, configure the endpoint the same way as SSE and Qoder will automatically detect and use it

   Example:

   ```json  theme={null}
   {
     "mcpServers": {
       "github": {
         "command": "npx",
         "args": [
           "-y",
           "@modelcontextprotocol/server-github"
         ],
         "env": {
           "GITHUB_PERSONAL_ACCESS_TOKEN": "<YOUR_TOKEN>"
         }
       }
     }
   }
   ```

3. Close the file and click **Save** when prompted.

After saving, the new server appears in your list. The link icon means the connection is successful. Expand the entry to view the available tools.

> **Tip:** In the server details, you can configure the per-request timeout using the **Request Timeout** drop-down. If a request runs longer than this value, Qoder stops the call and shows a timeout message in the chat.

### Option 2: Use an MCP server from MCP Square

1. Click the **MCP Square** tab.

2. Browse the list of available servers and click **Install** on the one you want.

   > **Note:** Some MCP servers require additional environment variables—such as `API_KEY` or `ACCESS_TOKEN`—to function. These must be configured manually.

3. Go to the **My Servers** tab to confirm the installation. Expand the details to see the tools list.

   > **Note:** If a server fails to start due to missing dependencies, click **Quick Fix**. If the issue persists, install the dependencies manually. For troubleshooting, see [MCP common issues](https://docs.qoder.com/troubleshooting/mcp-common-issue).

## Use MCP tools

Qoder automatically selects the appropriate MCP tool based on:

* Your input prompt
* The tool's name and description

Before Qoder calls an MCP tool, you are prompted with a confirmation. To automatically run all the subsequent MCP servers, select this confirmation. Then, the agent uses the tool's output to proceed with the next steps in the workflow.

### Steps 

1. In the AI Chat panel, switch to Agent mode and enter your prompt.
2. Before calling a tool, Qoder prompts for confirmation. Press `⌘` `⏎` (macOS) or `Ctrl` `Enter` (Windows) to execute.
3. After execution, the result appears in the chat.

   Expand the response to view detailed input and output.
4. Review any generated code and accept changes as needed.

## Example scenarios

### Scenario 1: Retrieve and process web content (remote MCP via SSE)

Use an MCP server to fetch and convert web content from HTML to Markdown for easier reading.

**Step 1: Get the MCP SSE server endpoint**

1. Visit the official MCP marketplace website.
2. Copy the SSE endpoint URL for the [fetch server](https://mcpservers.org/servers/modelcontextprotocol/fetch).

**Step 2: Add the MCP server**

In the Qoder IDE, go to the **MCP** page, and edit the MCP server with the following:

* Name:`fetch`
* Type:`SSE`
* Server endpoint: Paste the copied URL. 

Example:

```json  theme={null}
{
  "mcpServers": {
    "fetch": {
      "type": "sse",
      "url": "https://mcp.api-inference.modelscope.net/******/sse"
    }
  }
}
```

**Step 3: Complete configuration**

Once saved, the link icon confirms the server is ready. Expand the details to see the tools list.

**Step 4: Use in Qoder**

In Agent mode, enter: 

```plaintext  theme={null}
Summarize this document: https://docs.qoder.com/user-guide/chat/overview
```

### Scenario 2: Query city weather (local MCP via STDIO)

Use a local MCP server to retrieve real-time weather data.

**Step 1: Check prerequisites**

Ensure Node.js is installed. You can ask Qoder to verify:

```plaintext  theme={null}
Check my local environment to ensure Node.js is installed
```

**Step 2: Add an MCP server**

In the Qoder IDE, go to the **MCP** page, and edit MCP server with the followings:

* Name:`weather`
* Type:`STDIO`
* Command:`npx`
* Arguments:

```shellscript  theme={null}
-y @h1deya/mcp-server-weather
```

Example:

```json  theme={null}
{
  "mcpServers": {
    "weather": {
      "command": "npx",
      "args": [
        "-y",
        "@h1deya/mcp-server-weather"
      ]
    }
  }
}
```

**Step 3: Complete configuration**

Once saved, the link icon confirms the server is ready. Expand the details to see the tools list.

**Step 4: Use in Qoder**

In Agent mode, enter a prompt such as:

```plaintext  theme={null}
Check the weather in San Francisco, United States
```

Then, follow up with:

```plaintext  theme={null}
Are there any weather alerts in the United States tomorrow?
```

## References

* [MCP common issues](https://docs.qoder.com/troubleshooting/mcp-common-issue)
* [Terminal execution exceptions](https://docs.qoder.com/troubleshooting/terminal-execution-exceptions)
*************
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Skills

Skills are a mechanism in Qoder for packaging domain expertise into reusable capabilities. Each Skill contains a `SKILL.md` file that defines the skill's description, instructions, and optional auxiliary files. Skills work identically in both Qoder IDE and CLI.

**Key features**:

* **Intelligent invocation**: The model autonomously decides when to use a Skill based on user requests and descriptions
* **Modular design**: Each Skill focuses on solving a specific type of task
* **Flexible extension**: Supports both user-level and project-level custom Skills

## Install a Skill

### Quick install (recommended)

Use the [skills CLI](https://github.com/vercel-labs/skills) to install Skills from [skills.sh](https://skills.sh) marketplace or GitHub repositories:

```bash  theme={null}
# Install from skills.sh marketplace
npx skills add vercel-labs/agent-browser -a qoder

# Install specific skill from GitHub repository
npx skills add https://github.com/anthropics/skills --skill skill-creator -a qoder
```

> See [skills CLI documentation](https://github.com/vercel-labs/skills) for more usage patterns.

### Manual installation

Copy the target Skill file to the paths below, then restart Qoder IDE to view the loaded Skills list via `/` in the dialog.

#### Storage Locations

| Location | Path                                    | Scope                         |
| -------- | --------------------------------------- | ----------------------------- |
| Personal | `~/.qoder/skills/{skill-name}/SKILL.md` | All projects for current user |
| Project  | `.qoder/skills/{skill-name}/SKILL.md`   | Current project only          |

> Project Skills override Personal Skills with the same name.

## How to Use

There are two triggering methods:

1. **Automatic Trigger**: Describe your need directly, and the model will automatically determine whether to use an appropriate Skill:

```
Analyze the errors in this log file
```

The model will automatically recognize and invoke the `log-analyzer` Skill.

2. **Manual Trigger**: Use `/skill-name` to trigger manually:

```
/log-analyzer
```

## Use Cases

**When to use Skills**:

* **Complex specialized tasks**: Workflows requiring domain expertise (code review, PDF processing, API design)
* **Standardized processes**: Tasks following fixed steps (commit conventions, deployment flows)
* **Team knowledge sharing**: Package best practices for team use
* **Repetitive work**: Frequently executed tasks requiring specialized guidance

### Example Scenarios

#### Log Analysis

Create a `log-analyzer` Skill that automatically activates when you say "analyze this log", helping identify errors, performance issues, and anomaly patterns.

#### API Documentation Generation

Create an `api-doc-generator` Skill that automatically identifies API endpoints and generates standard documentation and OpenAPI specs.

#### Code Review

Create a `code-reviewer` Skill that automatically reviews code according to team standards, checking for potential issues and best practices.

## Full Documentation

For the complete guide on Skills, including how to create them, write SKILL.md files, best practices, and troubleshooting, see [Skills Full Documentation](/cli/Skills).
*******
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Deeplinks

Deeplinks allow you to share AI Chat prompts, Quest tasks, rules, and MCP server configurations with others through simple URLs. When you click a deeplink, the IDE opens and displays a confirmation dialog showing the content to be added. Deeplinks never execute automatically until you review and confirm.

![deeplink example](https://img.alicdn.com/imgextra/i3/O1CN01G7hA6H1tO8KijbVxj_!!6000000005891-1-tps-1280-713.gif)

## URL Format

```
{scheme}://{host}/{path}?{parameters}
```

| Component    | Description                 | Example                                |
| ------------ | --------------------------- | -------------------------------------- |
| `scheme`     | Protocol                    | `qoder`                                |
| `host`       | Deeplink handler identifier | `aicoding.aicoding-deeplink`           |
| `path`       | Action path                 | `/chat`, `/quest`, `/rule`, `/mcp/add` |
| `parameters` | URL query parameters        | `text=hello&mode=agent`                |

## Available Deeplink Types

| Path       | Description       | Login Required |
| ---------- | ----------------- | -------------- |
| `/chat`    | Create AI Chat    | Yes            |
| `/quest`   | Create Quest task | Yes            |
| `/rule`    | Create rule       | No             |
| `/mcp/add` | Add MCP server    | No             |

***

## Create AI Chat /chat

Share prompts that can be directly used in chat. When clicking a chat deeplink, the IDE opens and pre-fills the chat input with the specified content.

### URL Format

```
qoder://aicoding.aicoding-deeplink/chat?text={prompt}&mode={mode}
```

### Parameters

| Parameter | Required | Description                                                |
| --------- | -------- | ---------------------------------------------------------- |
| `text`    | Yes      | The prompt content to pre-fill                             |
| `mode`    | No       | Chat mode: `agent` or `ask` (default: user's current mode) |

### Example

```
qoder://aicoding.aicoding-deeplink/chat?text=Help%20me%20refactor%20this%20code&mode=agent
```

### Generate Link Code

<Tabs>
  <Tab title="TypeScript">
    ```typescript  theme={null}
    function generateChatDeeplink(text: string, mode?: 'agent' | 'ask'): string {
      if (!text) {
        throw new Error('Missing required parameter: text');
      }

      const url = new URL('qoder://aicoding.aicoding-deeplink/chat');
      url.searchParams.set('text', text);
      if (mode) {
        url.searchParams.set('mode', mode);
      }

      return url.toString();
    }

    // Example
    const deeplink = generateChatDeeplink('Help me refactor this code', 'agent');
    console.log(deeplink);
    // qoder://aicoding.aicoding-deeplink/chat?text=Help+me+refactor+this+code&mode=agent
    ```
  </Tab>

  <Tab title="Python">
    ```python  theme={null}
    from urllib.parse import urlencode

    def generate_chat_deeplink(text: str, mode: str = None) -> str:
        if not text:
            raise ValueError('Missing required parameter: text')

        params = {'text': text}
        if mode:
            params['mode'] = mode

        return f"qoder://aicoding.aicoding-deeplink/chat?{urlencode(params)}"

    # Example
    deeplink = generate_chat_deeplink('Help me refactor this code', 'agent')
    print(deeplink)
    ```
  </Tab>
</Tabs>

***

## Create Quest Task /quest

Share Quest tasks that enable AI to autonomously complete complex development tasks. Quest mode allows AI to plan, execute, and iterate on tasks with minimal human intervention.

### URL Format

```
qoder://aicoding.aicoding-deeplink/quest?text={description}&agentClass={agentClass}
```

### Parameters

| Parameter    | Required | Description                                                               |
| ------------ | -------- | ------------------------------------------------------------------------- |
| `text`       | Yes      | Task description                                                          |
| `agentClass` | No       | Execution mode: `LocalAgent` (default), `LocalWorktree`, or `RemoteAgent` |

#### Execution Modes

| Mode            | Description                      |
| --------------- | -------------------------------- |
| `LocalAgent`    | Execute in current workspace     |
| `LocalWorktree` | Execute in isolated git worktree |
| `RemoteAgent`   | Execute on remote server         |

### Example

```
qoder://aicoding.aicoding-deeplink/quest?text=Implement%20user%20authentication%20with%20JWT&agentClass=LocalWorktree
```

### Generate Link Code

<Tabs>
  <Tab title="TypeScript">
    ```typescript  theme={null}
    type AgentClass = 'LocalAgent' | 'LocalWorktree' | 'RemoteAgent';

    function generateQuestDeeplink(text: string, agentClass?: AgentClass): string {
      if (!text) {
        throw new Error('Missing required parameter: text');
      }

      const url = new URL('qoder://aicoding.aicoding-deeplink/quest');
      url.searchParams.set('text', text);
      if (agentClass) {
        url.searchParams.set('agentClass', agentClass);
      }

      return url.toString();
    }

    // Example
    const deeplink = generateQuestDeeplink('Implement user authentication with JWT', 'LocalWorktree');
    console.log(deeplink);
    ```
  </Tab>

  <Tab title="Python">
    ```python  theme={null}
    from urllib.parse import urlencode

    def generate_quest_deeplink(text: str, agent_class: str = None) -> str:
        if not text:
            raise ValueError('Missing required parameter: text')

        params = {'text': text}
        if agent_class:
            params['agentClass'] = agent_class

        return f"qoder://aicoding.aicoding-deeplink/quest?{urlencode(params)}"

    # Example
    deeplink = generate_quest_deeplink('Implement user authentication with JWT', 'LocalWorktree')
    print(deeplink)
    ```
  </Tab>
</Tabs>

***

## Create Rule /rule

Share rules to guide AI behavior. Rules can define coding standards, project conventions, or specific instructions for AI responses.

### URL Format

```
qoder://aicoding.aicoding-deeplink/rule?name={ruleName}&text={ruleContent}
```

### Parameters

| Parameter | Required | Description                  |
| --------- | -------- | ---------------------------- |
| `name`    | Yes      | Rule name (used as filename) |
| `text`    | Yes      | Rule content                 |

### Example

```
qoder://aicoding.aicoding-deeplink/rule?name=typescript-conventions&text=Always%20use%20strict%20TypeScript%20types
```

### Generate Link Code

<Tabs>
  <Tab title="TypeScript">
    ```typescript  theme={null}
    function generateRuleDeeplink(name: string, text: string): string {
      if (!name || !text) {
        throw new Error('Missing required parameters: name and text');
      }

      const url = new URL('qoder://aicoding.aicoding-deeplink/rule');
      url.searchParams.set('name', name);
      url.searchParams.set('text', text);

      return url.toString();
    }

    // Example
    const deeplink = generateRuleDeeplink(
      'typescript-conventions',
      `Always use strict TypeScript types.
    Avoid using 'any' type.
    Prefer interfaces over type aliases for object shapes.`
    );
    console.log(deeplink);
    ```
  </Tab>

  <Tab title="Python">
    ```python  theme={null}
    from urllib.parse import urlencode

    def generate_rule_deeplink(name: str, text: str) -> str:
        if not name or not text:
            raise ValueError('Missing required parameters: name and text')

        params = {'name': name, 'text': text}
        return f"qoder://aicoding.aicoding-deeplink/rule?{urlencode(params)}"

    # Example
    deeplink = generate_rule_deeplink(
        'typescript-conventions',
        """Always use strict TypeScript types.
    Avoid using 'any' type.
    Prefer interfaces over type aliases for object shapes."""
    )
    print(deeplink)
    ```
  </Tab>
</Tabs>

***

## Add MCP Server /mcp/add

Share MCP (Model Context Protocol) server configurations. MCP servers extend AI capabilities by providing additional tools and context sources.

### URL Format

```
qoder://aicoding.aicoding-deeplink/mcp/add?name={serverName}&config={base64EncodedConfig}
```

### Parameters

| Parameter | Required | Description                                  |
| --------- | -------- | -------------------------------------------- |
| `name`    | Yes      | MCP server name                              |
| `config`  | Yes      | Base64 encoded MCP server JSON configuration |

### Example

```
qoder://aicoding.aicoding-deeplink/mcp/add?name=postgres&config=JTdCJTIyY29tbWFuZCUyMiUzQSUyMm5weCUyMiUyQyUyMmFyZ3MlMjIlM0ElNUIlMjIteSUyMiUyQyUyMiU0MG1vZGVsY29udGV4dHByb3RvY29sJTJGc2VydmVyLXBvc3RncmVzJTIyJTJDJTIycG9zdGdyZXNxbCUzQSUyRiUyRmxvY2FsaG9zdCUyRm15ZGIlMjIlNUQlN0Q%3D
```

### Generate Link Code

MCP server JSON configuration encoding Process:

1. Create the configuration JSON object
2. Serialize with `JSON.stringify()`
3. URL encode with `encodeURIComponent()`
4. Base64 encode with `btoa()`
5. URL encode the result with `encodeURIComponent()`

<Tabs>
  <Tab title="TypeScript">
    ```typescript  theme={null}
    interface McpServerConfig {
      command?: string;
      args?: string[];
      url?: string;
      env?: Record<string, string>;
    }

    function generateMcpAddDeeplink(name: string, config: McpServerConfig): string {
      if (!name) {
        throw new Error('Missing required parameter: name');
      }
      if (!config) {
        throw new Error('Missing required parameter: config');
      }
      if (!config.command && !config.url) {
        throw new Error('Config must contain either "command" or "url"');
      }

      const configJson = JSON.stringify(config);
      const base64Config = btoa(encodeURIComponent(configJson));
      const encodedName = encodeURIComponent(name);
      const encodedConfig = encodeURIComponent(base64Config);

      return `qoder://aicoding.aicoding-deeplink/mcp/add?name=${encodedName}&config=${encodedConfig}`;
    }

    // Example 1: PostgreSQL MCP Server
    const postgresDeeplink = generateMcpAddDeeplink('postgres', {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-postgres', 'postgresql://localhost/mydb']
    });
    console.log(postgresDeeplink);

    // Example 2: GitHub MCP Server with environment variables
    const githubDeeplink = generateMcpAddDeeplink('github', {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-github'],
      env: { GITHUB_PERSONAL_ACCESS_TOKEN: '<YOUR_TOKEN>' }
    });
    console.log(githubDeeplink);

    // Example 3: HTTP-based MCP Server
    const httpDeeplink = generateMcpAddDeeplink('custom-server', {
      url: 'https://mcp.example.com/sse'
    });
    console.log(httpDeeplink);
    ```
  </Tab>

  <Tab title="Python">
    ```python  theme={null}
    import json
    import base64
    from urllib.parse import quote

    def generate_mcp_add_deeplink(name: str, config: dict) -> str:
        if not name:
            raise ValueError('Missing required parameter: name')
        if not config:
            raise ValueError('Missing required parameter: config')
        if 'command' not in config and 'url' not in config:
            raise ValueError('Config must contain either "command" or "url"')

        config_json = json.dumps(config)
        config_encoded = quote(config_json)
        config_base64 = base64.b64encode(config_encoded.encode()).decode()
        encoded_name = quote(name)
        encoded_config = quote(config_base64)

        return f"qoder://aicoding.aicoding-deeplink/mcp/add?name={encoded_name}&config={encoded_config}"

    # Example 1: PostgreSQL MCP Server
    postgres_deeplink = generate_mcp_add_deeplink('postgres', {
        'command': 'npx',
        'args': ['-y', '@modelcontextprotocol/server-postgres', 'postgresql://localhost/mydb']
    })
    print(postgres_deeplink)

    # Example 2: GitHub MCP Server with environment variables
    github_deeplink = generate_mcp_add_deeplink('github', {
        'command': 'npx',
        'args': ['-y', '@modelcontextprotocol/server-github'],
        'env': { 'GITHUB_PERSONAL_ACCESS_TOKEN': '<YOUR_TOKEN>' }
    })
    print(github_deeplink)
    ```
  </Tab>
</Tabs>

***

## Security Considerations

> **Important**: Always review deeplink content before sharing or clicking.

* **Never include sensitive data**: Do not embed API keys, passwords, or proprietary code in deeplinks
* **Verify the source**: Only click deeplinks from trusted sources
* **Review before confirming**: The IDE always shows a confirmation dialog - carefully review the content before proceeding
* **No automatic execution**: Deeplinks never execute automatically; user confirmation is always required

## Troubleshooting

| Issue                           | Possible Cause                   | Solution                                                                             |
| ------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------ |
| "Unregistered deeplink path"    | Unsupported deeplink path        | Check if the path is supported and ensure Qoder version is 0.2.21 or above           |
| "Missing required parameter"    | Parameter not provided           | Check that all required parameters are included in the URL                           |
| "Invalid JSON config"           | Malformed JSON                   | Validate JSON structure before encoding                                              |
| "Quest mode is disabled"        | Quest feature not enabled        | Enable Quest mode in Settings                                                        |
| Login prompt appears            | Deeplink requires authentication | Sign in to your account first                                                        |
| "Invalid Base64 encoded config" | Incorrect MCP config encoding    | Ensure correct encoding order: JSON → encodeURIComponent → btoa → encodeURIComponent |

## URL Length Limits

Deeplink URLs should not exceed **8,000 characters**. For longer content, consider:

* Shortening the prompt or rule content
* Using external references instead of inline content
* Splitting into multiple deeplinks
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Memory

Qoder offers long-term memory capabilities. As developers interact with Qoder, it gradually builds a comprehensive memory base that includes information about the individual developer, specific projects, and encountered issues. This memory is automatically organized and updated over time.

With this capability, Qoder can engage with developers more effectively and, over time, develop a deeper understanding of each developer's unique needs and context.

> **Note:** When conflicts occur between [Rules](https://docs.qoder.com/user-guide/rules) and Memory, Rules take precedence.

## **Active memory**

Switch to Agent mode in the AI Chat panel and type what you'd like Qoder to remember. Qoder will save the information. You can retrieve it later by asking in the AI Chat panel.

## **Automatic memory**

Qoder automatically retains conversations and learns about your coding style and project details over time.

## **View memories**

In the upper-right corner of your Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)),  and select **Qoder Settings**. Then, click **Memories** to see saved memories. You can remove any unwanted entries.

## **Memory scope**

When a developer works on a project, both global memories—reflecting personal preferences—and project-specific memories are activated and applied throughout all interactions with Qoder.
**
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Indexing

Qoder automatically indexes your codebase by generating file embeddings when you open a project. This enables AI-powered code understanding, intelligent recommendations, and semantic search. Indexing happens incrementally, so new or modified files are processed in real time—no manual intervention required.

## **Configure indexing**

1. In the upper-right corner of your Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)), and select **Qoder Settings**.
2. In the left-side navigation pane, click **Indexing**.
3. Choose one of the following:

* To manually enable indexing, click **Create** next to **Codebase Indexing**.
* To enable continuous background indexing, toggle on **Automatic Indexing**.

> **Note:**  **Codebase indexing supports codebases up to 100,000 files**. Automatic indexing is enabled by default for codebases with fewer than 10,000 files. For larger codebases, indexing need to be enabled manually.

## **Ignore files**

By default, Qoder indexes all project files except:

* Files and directories specified in `.gitignore`
* Files listed in `.qoderignore`

### **Specify custom ignore files**

You can define additional files or directories to exclude from indexing.

1. In the upper-right corner of the Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)),   and select **Qoder Settings**.
2. In the left-side navigation pane, click **Indexing**.
3. Click **Manage** next to **Ignore Files**.
4. Add your custom patterns.

**Pattern examples**

| **Pattern** | **Description**                               |
| :---------- | :-------------------------------------------- |
| config.json | Ignores a specific file                       |
| dist/       | Ignores an entire directory                   |
| \*.log      | Ignores all files with .log extension         |
| \*\*/logs   | Ignores logs directories at any nesting level |
| !app/       | Excludes a path from being ignored (negation) |

**To check if a specific file is ignored, use the following command:**

`git check-ignore -v [file]`

## **FAQs**

### **Where can I view indexed codebases?**

A centralized index list is not currently available. You can inspect indexed codebases within the indexing settings of each project.

### **Is my source code stored on Qoder servers?**

No. Qoder does not store your source code.
**
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Indexing

Qoder automatically indexes your codebase by generating file embeddings when you open a project. This enables AI-powered code understanding, intelligent recommendations, and semantic search. Indexing happens incrementally, so new or modified files are processed in real time—no manual intervention required.

## **Configure indexing**

1. In the upper-right corner of your Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)), and select **Qoder Settings**.
2. In the left-side navigation pane, click **Indexing**.
3. Choose one of the following:

* To manually enable indexing, click **Create** next to **Codebase Indexing**.
* To enable continuous background indexing, toggle on **Automatic Indexing**.

> **Note:**  **Codebase indexing supports codebases up to 100,000 files**. Automatic indexing is enabled by default for codebases with fewer than 10,000 files. For larger codebases, indexing need to be enabled manually.

## **Ignore files**

By default, Qoder indexes all project files except:

* Files and directories specified in `.gitignore`
* Files listed in `.qoderignore`

### **Specify custom ignore files**

You can define additional files or directories to exclude from indexing.

1. In the upper-right corner of the Qoder IDE, click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)),   and select **Qoder Settings**.
2. In the left-side navigation pane, click **Indexing**.
3. Click **Manage** next to **Ignore Files**.
4. Add your custom patterns.

**Pattern examples**

| **Pattern** | **Description**                               |
| :---------- | :-------------------------------------------- |
| config.json | Ignores a specific file                       |
| dist/       | Ignores an entire directory                   |
| \*.log      | Ignores all files with .log extension         |
| \*\*/logs   | Ignores logs directories at any nesting level |
| !app/       | Excludes a path from being ignored (negation) |

**To check if a specific file is ignored, use the following command:**

`git check-ignore -v [file]`

## **FAQs**

### **Where can I view indexed codebases?**

A centralized index list is not currently available. You can inspect indexed codebases within the indexing settings of each project.

### **Is my source code stored on Qoder servers?**

No. Qoder does not store your source code.
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Agent Mode

Agent mode features autonomous decision-making, environment awareness, and tool utilization capabilities. It can leverage project search, file editing, terminal access, and other tools to execute coding tasks efficiently. Additionally, you can configure Model Context Protocol (MCP) tools to further extend the AI coding assistant's capabilities, making it even more aligned with development workflows.

The main difference between Agent mode and Ask mode is that Agent mode can autonomously apply changes without requiring constant confirmation from you.

Agent mode offers the following core features:

* Project-level changes: Based on task description, Agent mode can autonomously break down tasks and modify multiple code files. Through multi-turn conversations, code optimization or snapshot rollbacks can be achieved to complete tasks more efficiently.
* Plan making: Based on your inputs, Agent mode can create a step-by-step plan for you to review.
* Automatic environment awareness: Agent mode automatically detects project frameworks, technology stacks, required code files, and error messages from task descriptions, eliminating the need to manually add project context.
* Tool utilization: Agent mode autonomously uses various built-in tools, such as file read/write, code queries, and error troubleshooting. It also supports automatic discovery and use of MCP tools.
* Command execution: Agent mode autonomously decides which commands to execute. It then generates these commands and runs them in the terminal.

<div id="plan">
  ## **Planning**
</div>

Agent autonomously recognizes intent and automatically generates a plan for complex tasks. The generated plan is presented for your review, and upon confirmation, execution proceeds according to the plan. For more details on how Planning works, see [Planning](./plan-agent).

<div id="to-dos">
  ## **To-dos**
</div>

Based on your inputs, Qoder will generate a list of To-dos. If you would like to add more steps, just enter your requirements and Qoder will add corresponding To-dos to the plan.

At the bottom of chats, you can view the progress of each task:

* Empty circle - Task has not yet started.
* Loading circle - Task is currently in progress.
* Checkbox - Task is completed.

## **Programming tools**

Qoder provides a wide range of programming tools for Agent mode to use autonomously. These tools support file searching, file reading, directory traversal, semantic symbol retrieval, file modification, error message retrieval, commands execution, and more. Agent mode can also plan its next steps based on the returned results.

## **Execute commands**

Agent mode autonomously chooses and runs commands based on requirements. By default, you must confirm each command before it is executed.

* If you click **Run**, Agent mode will send the command for execution.
* If you click **Cancel**, Agent mode will skip running the command, and proceed to the next step based on your instructions.

For tasks running in the background, a "Running in Background" indicator will appear. Agent mode continues working on others tasks and returns to check the output when needed.

You can set up an allowed list for automatic command execution in the **Qoder Settings**. Click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)), select **Qoder Settings**, and navigate to **Chat**. To add multiple commands, separate them with commas.

## **MCP tools**

If MCP tools are configured, Agent mode autonomously decides whether to call an MCP tool to complete tasks. It will ask for your confirmation before proceeding. Click **Execute** to confirm, and Agent mode will invoke the MCP tool. The results returned will then be used as context for the next steps.

For more details on using MCP in Qoder, see [MCP](https://docs.qoder.com/user-guide/chat/model-context-protocol).

## **One-click enhancement for prompts**

Start with any prompt—quick, rough, or incomplete. Qoder’s one-click enhancer instantly refines it by adding context, chat histories and related context.

* Enter your prompt

  Type your initial idea in the input box (e.g., “Add ticket escalation”).
* Click “Enhance Prompt” ✨

  Qoder analyzes your context, chat history, and coding conventions to generate a detailed, actionable prompt.
* Review and edit

  The enhanced prompt includes clear objectives, constraints, and implementation guidance. You can further refine it as needed.
* Revert or submit

  Undo the enhancement if needed, or submit the improved prompt to generate high-quality response.
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Agent Mode

Agent mode features autonomous decision-making, environment awareness, and tool utilization capabilities. It can leverage project search, file editing, terminal access, and other tools to execute coding tasks efficiently. Additionally, you can configure Model Context Protocol (MCP) tools to further extend the AI coding assistant's capabilities, making it even more aligned with development workflows.

The main difference between Agent mode and Ask mode is that Agent mode can autonomously apply changes without requiring constant confirmation from you.

Agent mode offers the following core features:

* Project-level changes: Based on task description, Agent mode can autonomously break down tasks and modify multiple code files. Through multi-turn conversations, code optimization or snapshot rollbacks can be achieved to complete tasks more efficiently.
* Plan making: Based on your inputs, Agent mode can create a step-by-step plan for you to review.
* Automatic environment awareness: Agent mode automatically detects project frameworks, technology stacks, required code files, and error messages from task descriptions, eliminating the need to manually add project context.
* Tool utilization: Agent mode autonomously uses various built-in tools, such as file read/write, code queries, and error troubleshooting. It also supports automatic discovery and use of MCP tools.
* Command execution: Agent mode autonomously decides which commands to execute. It then generates these commands and runs them in the terminal.

<div id="plan">
  ## **Planning**
</div>

Agent autonomously recognizes intent and automatically generates a plan for complex tasks. The generated plan is presented for your review, and upon confirmation, execution proceeds according to the plan. For more details on how Planning works, see [Planning](./plan-agent).

<div id="to-dos">
  ## **To-dos**
</div>

Based on your inputs, Qoder will generate a list of To-dos. If you would like to add more steps, just enter your requirements and Qoder will add corresponding To-dos to the plan.

At the bottom of chats, you can view the progress of each task:

* Empty circle - Task has not yet started.
* Loading circle - Task is currently in progress.
* Checkbox - Task is completed.

## **Programming tools**

Qoder provides a wide range of programming tools for Agent mode to use autonomously. These tools support file searching, file reading, directory traversal, semantic symbol retrieval, file modification, error message retrieval, commands execution, and more. Agent mode can also plan its next steps based on the returned results.

## **Execute commands**

Agent mode autonomously chooses and runs commands based on requirements. By default, you must confirm each command before it is executed.

* If you click **Run**, Agent mode will send the command for execution.
* If you click **Cancel**, Agent mode will skip running the command, and proceed to the next step based on your instructions.

For tasks running in the background, a "Running in Background" indicator will appear. Agent mode continues working on others tasks and returns to check the output when needed.

You can set up an allowed list for automatic command execution in the **Qoder Settings**. Click the user icon or use the keyboard shortcut (`⌘` `⇧` `,` （macOS）or`Ctrl` `shift` `,`(Windows)), select **Qoder Settings**, and navigate to **Chat**. To add multiple commands, separate them with commas.

## **MCP tools**

If MCP tools are configured, Agent mode autonomously decides whether to call an MCP tool to complete tasks. It will ask for your confirmation before proceeding. Click **Execute** to confirm, and Agent mode will invoke the MCP tool. The results returned will then be used as context for the next steps.

For more details on using MCP in Qoder, see [MCP](https://docs.qoder.com/user-guide/chat/model-context-protocol).

## **One-click enhancement for prompts**

Start with any prompt—quick, rough, or incomplete. Qoder’s one-click enhancer instantly refines it by adding context, chat histories and related context.

* Enter your prompt

  Type your initial idea in the input box (e.g., “Add ticket escalation”).
* Click “Enhance Prompt” ✨

  Qoder analyzes your context, chat history, and coding conventions to generate a detailed, actionable prompt.
* Review and edit

  The enhanced prompt includes clear objectives, constraints, and implementation guidance. You can further refine it as needed.
* Revert or submit

  Undo the enhancement if needed, or submit the improved prompt to generate high-quality response.
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Smart Context Control

The AI uses a context window—its short-term memory—to keep track of your conversation. It processes your latest message along with previous ones that fit within this window, which has a fixed size measured in tokens. The longer the chat, the more tokens each message uses.

## How it Works

Qoder’s **Smart Context Control** gives you visibility and control over your conversation’s context window to help you balance detail, performance, and cost.

The system continuously monitors your token usage. When your conversation reaches a threshold (typically >40% of the maximum context window), Qoder surfaces two intelligent actions:

### Compact Chat

* **Summarizes** the entire conversation into a concise, dense context that preserves essential logic, decisions, and code.
* **Reduces future token consumption** significantly.
* **Note**: This is a *lossy compression*—minor details may be generalized or omitted for efficiency.

### New Chat

* **Starts a fresh chat** with an empty context window.
* **Ideal** when switching to a completely unrelated task. Prevents irrelevant history from inflating token usage or confusing the model.

> **Smart Context Control is disabled in two scenarios to protect quality**:
>
> * Early in a conversation (when token savings would be negligible).
> * While the AI is generating a response (to avoid interrupting or corrupting output).

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Browser Agent

Browser Agent is a capability extension in Agent mode that uses a browser to complete tasks. It can open web pages, browse content, click buttons, fill out forms, scroll pages, and take screenshots to provide feedback on page status in a controlled environment, helping you complete automated tasks that "require actual web access."

Simply describe your needs in natural language during an Agent session (e.g., "check the latest prices on the official website and summarize the differences"), and the Agent will automatically dispatch the Browser Agent when needed, without requiring you to manually switch modes or write scripts.

<div id="core-capabilities">
  ## **Core Capabilities**
</div>

The Browser Agent has the following main capabilities:

* **Open and Navigate Web Pages**
  * Open specified web pages based on URLs you provide.
  * Jump to new pages or tabs within the same site, such as clicking navigation links or pagination links.
  * Support multi-step navigation tasks, such as "open page A -> click menu B -> enter detail page C."

* **Read and Extract Information**
  * Read visible text content on the current page, such as titles, paragraphs, lists, and tables.
  * Extract key information from pages and summarize or compare it for you in natural language.
  * "Search" for relevant information on a page based on your instructions, such as "find price-related content on this page."

* **Interact and Operate Pages**
  * Click buttons, links, switch tabs, or expand/collapse folded content.
  * Enter text in input boxes, search boxes, and other form elements, and submit forms.
  * Scroll through pages to browse more content and avoid missing key information.

* **Visual Feedback and Status Awareness**
  * Take screenshots of the current page status as needed when performing complex steps, for subsequent judgment and explanation.
  * Sense whether the page has finished loading, whether a form has been successfully submitted, whether it has jumped to a new page, etc., to decide the next operation.

<div id="usage-scenarios">
  ## **Usage Scenarios**
</div>

You can consider using the Browser Agent in the following scenarios:

* **Information Retrieval and Comparison**
  * Visit product websites, documentation sites, or blogs to extract key information and generate summaries.
  * Compare multiple pages or multiple solutions, such as price, feature, or configuration differences.

* **Online Operations and Process Walkthroughs**
  * Walk through a "web-based" operation process, such as registering an account or submitting a work order (provided permissions allow and risks are controllable).
  * Help you organize typical usage steps for a web backend system and output a draft of operation instructions.

* **Assist Development and Testing**
  * Open online documentation or API references to extract parts relevant to your current code.
  * Browse the interface of a web application to help you check page structure, copy, or interaction logic, and provide optimization suggestions.

> It is recommended to specify goals and constraints in the task description (e.g., "read only, do not submit any forms" or "only access public documentation pages") to help the Agent complete tasks more safely and stably.

<div id="how-to-use">
  ## **How to Use in Agent Mode**
</div>

Browser Agent is built into Agent mode and requires no separate configuration. You can invoke it in two ways:

1. Automatic invocation: Agent mode intelligently determines when Browser Agent is needed based on your request.
2. Explicit invocation: Use the `/browser` command to explicitly request Browser Agent.

Detailed usage steps:

<Steps>
  <Step title="Enter Agent Mode">
    Open Qoder's chat panel and switch to Agent mode
  </Step>

  <Step title="Describe Your Task">
    Choose to use `/browser` for explicit invocation, or directly describe your needs in natural language, for example:

    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
      <span>`/browser Open https://example.com and summarize the main features`</span>
      <a href="qoder://aicoding.aicoding-deeplink/chat?text=%2F%E2%80%8Bbrowser%E2%80%8B%20Open%20https%3A%2F%2Fexample.com%20and%20summarize%20the%20main%20features&mode=agent" style={{fontSize: '12px', textDecoration: 'none', whiteSpace: 'nowrap', marginLeft: '12px'}}>→ Try in Qoder</a>
    </div>

    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
      <span>`/browser Check the 2025 pricing plans and organize them into a table`</span>
      <a href="qoder://aicoding.aicoding-deeplink/chat?text=%2F%E2%80%8Bbrowser%E2%80%8B%20Check%20the%202025%20pricing%20plans%20and%20organize%20them%20into%20a%20table&mode=agent" style={{fontSize: '12px', textDecoration: 'none', whiteSpace: 'nowrap', marginLeft: '12px'}}>→ Try in Qoder</a>
    </div>

    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
      <span>`/browser Analyze the theme customization options in this component library`</span>
      <a href="qoder://aicoding.aicoding-deeplink/chat?text=%2F%E2%80%8Bbrowser%E2%80%8B%20Analyze%20the%20theme%20customization%20options%20in%20this%20component%20library&mode=agent" style={{fontSize: '12px', textDecoration: 'none', whiteSpace: 'nowrap', marginLeft: '12px'}}>→ Try in Qoder</a>
    </div>
  </Step>

  <Step title="View Results">
    Browser Agent will:

    * Execute necessary web interactions
    * Provide detailed explanations of actions taken
    * Share screenshots for visual verification
    * Present extracted data in structured format
  </Step>
</Steps>

<div id="best-practices">
  ## **Usage Suggestions and Best Practices**
</div>

* **Clarify Goals and Boundaries**
  * Try to explain "the result to be achieved" in one sentence, rather than just describing a single operation.
  * For security or permission-sensitive operations, clearly state "do not perform submission/payment/deletion operations."

* **Provide Stable Entry Links**
  * Prioritize providing specific page URLs rather than vague search terms, which can reduce navigation interference.
  * If you need to operate across multiple pages, you can list key pages or paths in the prompt.

* **Moderately Split Tasks**
  * For very long processes (such as complex configuration wizards), you can split them into multiple small goals, execute them step by step, and confirm intermediate results.
  * After each stage ends, adjust the next instruction appropriately based on the results returned by the Browser Agent.

<div id="safety-limitations">
  ## **Safety and Limitations**
</div>

When using Browser Agent, please note the following:

* **Permissions and Privacy**
  * Avoid having the Browser Agent enter or expose any sensitive information (such as passwords, access tokens, personal privacy data, etc.) on web pages.
  * For operations involving account login, payment, or data writing, please prioritize manual completion, and then let the Agent perform read-only verification or explanation.

* **Page Compatibility and Stability**
  * Some sites that rely heavily on front-end frameworks or complex interactions may have slow loading or difficulty identifying elements.
  * If page structure or copy changes frequently, some steps may fail to execute. In this case, you can provide a more explicit description or switch to a more stable entry page.

* **Result Reliability**
  * Browser Agent's answers are based on real-time accessed web page content, but the web page itself may not be authoritative information. It is recommended to verify yourself before making key decisions.
  * For scenarios requiring legal, compliance, or high-risk business judgment, you should not rely solely on the automated results of Browser Agent.

***

Through Browser Agent, you can enable Qoder to not only "understand your code" but also "understand the web pages you are visiting," completing code editing and web page operation collaboration in the same conversation, greatly reducing the cost of switching back and forth between browsers and IDEs.
> ## Documentation Index
> Fetch the complete documentation index at: https://docs.qoder.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Quick Start

# Install

* Supported operating system: macOS, Linux, Windows(Windows Terminal).
* Supported CPU architecture: arm64, amd64

> Windows on Arm (arm64) is not yet supported.

You can install via:

**cURL**

```shell  theme={null}
curl -fsSL https://qoder.com/install | bash
```

**Homebrew** （macOS, Linux）

```shell  theme={null}
brew install qoderai/qoder/qodercli --cask
```

**NPM**

```shell  theme={null}
npm install -g @qoder-ai/qodercli
```

After installation, run the following command. If it prints the CLI version, the installation was successful.

```shell  theme={null}
qodercli --version
```

# Sign in

Authentication is required before using Qoder. The CLI will automatically prompt you to sign in the first time you execute a command.

There are two primary methods to authenticate:

* Interactive Sign in (Recommended)
* Environment Variable (for automated scripts)

**Method 1:  Sign in via TUI**

This method allows you to log in directly from the terminal's text-based user interface (TUI).

```shell  theme={null}
# Start Qoder CLI in the terminal
qodercli

# In the interactive prompt, enter /login
/login
```

The you can Choose one login method as you need:

* **login with browser**: This will open a Sign in page in your default web browser to complete authentication.
* **login with qoder personal access token**: You will be prompted to paste your Qoder Personal Access Token directly into the terminal.

After you make a selection, the application will guide you through the final steps.

> You can get your personal access token on the page: [https://qoder.com/account/integrations](https://qoder.com/account/integrations)

**Method 2: Sign in via Environment Variable**

For non-interactive sessions or automated environments (e.g., CI/CD pipelines), you can authenticate by setting an environment variable.

```shell  theme={null}
# Example for Linux/macOS
export QODER_PERSONAL_ACCESS_TOKEN="your_personal_access_token_here"
```

```shell  theme={null}
# Example for Windows (Command Prompt)
set QODER_PERSONAL_ACCESS_TOKEN="your_personal_access_token_here"
```

> If a valid token is set both via the `/login` command and this environment variable, the token provided through `/login` will take precedence.

# Use

Now that you're signed in, you can refer to [Using CLI](https://docs.qoder.com/cli/using-cli) and learn how to use the Qoder CLI.

# Upgrade

Automatic upgrade is enabled by default. You can also upgrade manually by the following these methods:

**cURL**

```shell  theme={null}
curl -fsSL https://qoder.com/install | bash -s -- --force
```

**Homebrew** （macOS, Linux）

```shell  theme={null}
brew update && brew upgrade
```

**NPM**

```shell  theme={null}
npm install -g @qoder-ai/qodercli
```

**Use the built-in update feature**

```shell  theme={null}
qodercli update
```

To disable automatic upgrade, set `autoUpdates` to `false` in `~/.qoder.json`.

```json  theme={null}
{
  "autoUpdates": false,
  "...": "..."
}
```

# Sign out

You can sign out using the `/logout` command as you need.

```shell  theme={null}
# In the interactive prompt, enter /logout
/logout
```

> If you authenticated using the `QODER_PERSONAL_ACCESS_TOKEN` environment variable, you must unset the variable before running `/logout`.
