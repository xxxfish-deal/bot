---
name: claude-code-integration
description: Integrate with Claude Code CLI for AI-assisted coding, debugging, and automation tasks. Use when you need to invoke Claude Code to analyze codebases, implement features, fix bugs, run terminal commands, or execute complex development workflows. Supports MCP server management, project-scoped configurations, and cross-platform execution (macOS, Linux, Windows, WSL). Provides tools for starting Claude Code sessions, executing prompts, managing MCP servers, and integrating with CI/CD pipelines.
---

# Claude Code Integration

This skill enables OpenClaw to integrate with Claude Code CLI for powerful AI-assisted development workflows.

## Overview

Claude Code is Anthropic's CLI tool for AI-powered software development. It can:
- Build features from natural language descriptions
- Debug and fix issues automatically
- Navigate and understand any codebase
- Automate tedious development tasks
- Execute commands and create commits
- Integrate with external tools via MCP (Model Context Protocol)

## Prerequisites

### Install Claude Code

**macOS, Linux, WSL:**
```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Windows PowerShell:**
```powershell
irm https://claude.ai/install.ps1 | iex
```

**Windows CMD:**
```cmd
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

**Homebrew (macOS):**
```bash
brew install --cask claude-code
```

**WinGet (Windows):**
```powershell
winget install Anthropic.ClaudeCode
```

### Verify Installation

```bash
claude --version
```

## Core Capabilities

### 1. Execute Claude Code Prompts

Run natural language prompts through Claude Code:

```bash
claude -p "Implement a login feature with JWT authentication"
```

### 2. Claude Code Sessions

Start interactive sessions:
```bash
cd your-project
claude
```

### 3. MCP Server Management

List configured MCP servers:
```bash
claude mcp list
```

Add HTTP MCP server:
```bash
claude mcp add --transport http github https://api.githubcopilot.com/mcp/
```

Add local stdio server:
```bash
claude mcp add --transport stdio filesystem -- npx -y @modelcontextprotocol/server-filesystem
```

Remove MCP server:
```bash
claude mcp remove github
```

### 4. Use Claude Code as MCP Server

Start Claude Code as an MCP server for other applications:
```bash
claude mcp serve
```

## Usage Patterns

### Pattern 1: Quick Code Analysis

```
User: "Analyze the authentication flow in this codebase"
→ Run: claude -p "Analyze the authentication flow in this codebase"
```

### Pattern 2: Feature Implementation

```
User: "Add user profile picture upload feature"
→ Run: claude -p "Add a user profile picture upload feature with the following requirements: 1) Support JPG/PNG, 2) Max 5MB, 3) Store in S3, 4) Return URL"
```

### Pattern 3: Bug Fixing

```
User: "Fix the memory leak in the image processing module"
→ Run: claude -p "Find and fix the memory leak in the image processing module. Check for: 1) Unclosed file handles, 2) Event listener leaks, 3) Circular references"
```

### Pattern 4: Codebase Navigation

```
User: "Find all API endpoints and their documentation"
→ Run: claude -p "Find all API endpoints in this codebase and provide documentation for each including: 1) Route path, 2) HTTP method, 3) Parameters, 4) Response format"
```

### Pattern 5: CI/CD Integration

```bash
# In CI pipeline
tail -f app.log | claude -p "Slack me if you see any anomalies appear in this log stream"

# Automated code review
claude -p "If there are new text strings, translate them into French and raise a PR for @lang-fr-team to review"
```

## MCP Server Integration

### Popular MCP Servers

| Server | Purpose | Command |
|--------|---------|---------|
| GitHub | PR review, issue management | `claude mcp add --transport http github https://api.githubcopilot.com/mcp/` |
| Sentry | Error monitoring | `claude mcp add --transport http sentry https://mcp.sentry.dev/mcp` |
| Filesystem | File operations | `claude mcp add --transport stdio fs -- npx -y @modelcontextprotocol/server-filesystem` |
| PostgreSQL | Database queries | `claude mcp add --transport stdio db -- npx -y @bytebase/dbhub` |

### Project-Scoped MCP Configuration

Create `.mcp.json` in project root for team sharing:

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    },
    "database": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub"],
      "env": {
        "DB_URL": "${DB_URL}"
      }
    }
  }
}
```

### Environment Variable Expansion

Support for environment variables in `.mcp.json`:

```json
{
  "mcpServers": {
    "api-server": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": {
        "Authorization": "Bearer ${API_KEY}"
      }
    }
  }
}
```

## Tool Functions

### executeClaudePrompt

Execute a one-shot Claude Code prompt and return the result.

**Parameters:**
- `prompt` (string, required): The natural language instruction
- `timeout` (number, optional): Timeout in seconds (default: 120)
- `projectPath` (string, optional): Working directory (default: current)

**Example:**
```javascript
const result = await tools.executeClaudePrompt({
  prompt: "Write a unit test for the user authentication function",
  timeout: 60,
  projectPath: "/path/to/project"
});
```

### startClaudeSession

Start an interactive Claude Code session (for long-running tasks).

**Parameters:**
- `projectPath` (string, optional): Project directory
- `systemPrompt` (string, optional): Custom system prompt

**Example:**
```javascript
await tools.startClaudeSession({
  projectPath: "/path/to/project",
  systemPrompt: "You are a senior Python developer specializing in Django"
});
```

### manageMCPServer

Add, list, or remove MCP servers.

**Parameters:**
- `action` (string, required): "add", "list", or "remove"
- `serverName` (string, required): Name of the MCP server
- `transport` (string, optional): "http", "sse", or "stdio"
- `serverUrl` (string, optional): URL for remote servers
- `command` (string, optional): Command for stdio servers
- `args` (string[], optional): Command arguments
- `env` (object, optional): Environment variables

**Example:**
```javascript
await tools.manageMCPServer({
  action: "add",
  serverName: "github",
  transport: "http",
  serverUrl: "https://api.githubcopilot.com/mcp/"
});
```

### runCICommand

Execute Claude Code in CI/CD context.

**Parameters:**
- `command` (string, required): The CI/CD command to run
- `condition` (string, optional): Condition for execution

**Example:**
```javascript
await tools.runCICommand({
  command: "claude -p \"Review the changes in this PR and suggest improvements\"",
  condition: "When new code is pushed"
});
```

## Integration with OpenClaw

### Direct Prompt Execution

```javascript
// Simple prompt execution
const analysis = await tools.executeClaudePrompt({
  prompt: "Explain the architecture of this project"
});
```

### Conditional Workflows

```javascript
// Run Claude Code only when specific conditions are met
if (needsCodeReview) {
  await tools.executeClaudePrompt({
    prompt: "Review the recent changes and suggest improvements"
  });
}
```

### MCP Server Setup

```javascript
// Configure MCP servers for enhanced capabilities
await tools.manageMCPServer({
  action: "add",
  serverName: "database",
  transport: "stdio",
  command: "npx",
  args: ["-y", "@bytebase/dbhub"]
});
```

### Batch Operations

```javascript
// Execute multiple Claude Code tasks
const tasks = [
  "Write tests for user model",
  "Document API endpoints",
  "Optimize database queries"
];

for (const task of tasks) {
  await tools.executeClaudePrompt({ prompt: task });
}
```

## Best Practices

### 1. Timeout Management

- Set appropriate timeouts based on task complexity
- Complex refactoring: 300+ seconds
- Simple code generation: 60-120 seconds
- Quick analysis: 30-60 seconds

### 2. Context Provision

Provide sufficient context in prompts:
```
❌ "Fix the bug"
✅ "Fix the null pointer exception in userService.getProfile() 
    on line 142. The error occurs when user.profile is undefined. 
    Expected behavior: Return default profile. Current behavior: Crashes."
```

### 3. Project Scope

Always specify the working directory for accurate analysis:
```javascript
await tools.executeClaudePrompt({
  prompt: "Find security vulnerabilities",
  projectPath: "/path/to/project"
});
```

### 4. Error Handling

Implement robust error handling:
```javascript
try {
  const result = await tools.executeClaudePrompt({
    prompt: "Implement feature X",
    timeout: 180
  });
  return result;
} catch (error) {
  console.error("Claude Code execution failed:", error);
  return null;
}
```

### 5. Security Considerations

- Never pass sensitive credentials in plain text
- Use environment variables for API keys
- Review generated code before deployment
- Validate MCP server sources

## Troubleshooting

### Command Not Found

```bash
# Verify installation
claude --version

# If not found, add to PATH
export PATH="$HOME/.claude/bin:$PATH"
```

### Authentication Issues

```bash
# Re-authenticate
claude login

# Check authentication status
claude auth status
```

### MCP Server Connection Failed

```bash
# List all MCP servers
claude mcp list

# Check server status
claude mcp get <server-name>

# Remove and re-add if needed
claude mcp remove <server-name>
claude mcp add --transport http <server-name> <url>
```

### Timeout Errors

- Increase timeout for complex tasks
- Break down large tasks into smaller steps
- Simplify prompts for faster execution

## Advanced Configuration

### Project-Scoped MCP

Create `.mcp.json` in project root:
```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    },
    "sentry": {
      "type": "http", 
      "url": "https://mcp.sentry.dev/mcp"
    }
  }
}
```

### Managed MCP (Enterprise)

For organizations requiring centralized control, deploy `managed-mcp.json`:
- macOS: `/Library/Application Support/ClaudeCode/managed-mcp.json`
- Linux: `/etc/claude-code/managed-mcp.json`
- Windows: `C:\Program Files\ClaudeCode\managed-mcp.json`

### Tool Search Configuration

Configure MCP Tool Search behavior:
```bash
# Always enable
ENABLE_TOOL_SEARCH=true claude

# Disable entirely  
ENABLE_TOOL_SEARCH=false claude

# Custom threshold
ENABLE_TOOL_SEARCH=auto:5 claude
```

## Cross-Platform Notes

### macOS
- Full support including Spotlight integration
- Homebrew installation available

### Linux
- Native support for all distributions
- WSL support on Windows

### Windows
- Native PowerShell and CMD support
- WinGet installation available
- WSL2 recommended for best experience

## Resources

- [Claude Code Documentation](https://code.claude.com/docs)
- [MCP Protocol Specification](https://modelcontextprotocol.io/introduction)
- [Anthropic CLI GitHub](https://github.com/anthropics/anthropic-cli)
- [MCP Servers List](https://github.com/modelcontextprotocol/servers)

## Changelog

### v1.0.0
- Initial release
- Basic prompt execution
- MCP server management
- CI/CD integration support
- Cross-platform compatibility
