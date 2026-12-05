---
slug: connectors-mcp-coding-agents
chapter: 5
short: Connectors, MCP and coding agents
title: AWS Quick Connectors, MCP and Coding Agents | Balram R.
description: Cloud connectors, local MCP servers and coding agents like Kiro in AWS Quick desktop: which to use, how tool permissions work, and limits to plan for.
published: 2026-12-02
modified: 2026-12-02
---

# Connectors, MCP and coding agents in AWS Quick

Connectors are how AWS Quick reaches beyond its own chat: your email and calendar, your team's tools, servers you run yourself, and coding agents that write code on your machine. They all live on one tab, **Customize > Connectors**, but they behave very differently. This chapter explains the four kinds, the permission settings that decide when Quick asks before acting, and the limits that catch people out.

## Four kinds of connector

| Kind | What it is | Runs | Who can use it | Works when your computer is off |
|---|---|---|---|---|
| **Cloud connector** | A link to a service such as Outlook, Slack, Jira or Salesforce, or a hosted MCP server | From your AWS Quick account | You, plus anyone it's shared with | Yes |
| **System tool** | Built in: web search, browser automation, code execution, image generation, transcription and more | Some in the cloud, some on your computer | Everyone | The cloud ones, yes |
| **Local connector** | An MCP server on your computer, or one you reach at a URL from it | Through the desktop app | Only you | No |
| **Coding agent** | Kiro, Claude Code or another coding tool installed on your computer | On your computer | Only you | No |

::diagram D16

The deciding question is usually: **does anyone else, or any device other than this laptop, need it?** If yes, it has to be a cloud connector. If it's yours alone and lives on your machine, a local connector is quicker to set up.

## Cloud connectors

Choose **Browse all** to open the catalog. **Suggested for you** shows connectors your organisation has already set up and shared with you, plus popular ones. For most services you choose **Install** and then sign in to that service; Quick uses an Amazon-hosted OAuth app by default, so there's nothing to configure.

**Create > Cloud connector** is the route when the one-click option isn't enough: your company wants its own OAuth app, the service has no default app, or you're connecting a hosted MCP server for a team. It also lets the owner set the name, the description, who it's shared with and its tool permissions.

Once connected, a cloud connector works from the web, the phone and the desktop app alike, and from routines while your laptop is closed. Each service has its own separate connection, so you can sign out of one without touching the others. For services with several workspaces, such as Slack, use **Set preferred workspace**.

The [supported integrations list](https://docs.aws.amazon.com/quick/latest/userguide/supported-integrations.html) is long (more than 60 services on the check date) and changes often, so check it rather than assume.

## Tool permissions: when Quick asks first

Every connector offers tools, and some of them change things: send a message, create a ticket, update a record. Whether Quick pauses for your OK is set in layers: your admin, then the connector's owner, then you. When the owner sets a tool, that setting wins.

::diagram D17

**The connector owner** (usually whoever set it up and shared it) picks one of three settings per tool, enforced for everybody:

- **Let users choose** (the default) hands the decision to each user.
- **Always ask** makes every run pause for consent.
- **Disabled** removes the tool.

**You**, when the owner leaves the choice to you, pick per tool between **Always allow**, **Ask each time** and **Always deny**. The defaults are sensible: tools that write start on Ask each time, tools that only read start on Always allow.

Three details matter for MCP servers in particular:

- Quick treats an MCP tool as read-only **only if the server marks it with the `readOnlyHint` annotation**. Every other MCP tool counts as a write and asks by default. If you build MCP servers, mark your read tools.
- When a server adds new tools and the connector syncs, **the new tools arrive switched off** until the owner reviews them.
- Your choices apply to scheduled agents too. A routine can only do what you've allowed, and a tool on Ask each time makes the run wait for you ([Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control) covers approvals).

## System tools

System tools come with Quick: web search, file downloads, browser automation, image generation, code execution, transcription of audio and video, knowledge search, the knowledge graph and memory, routine management from chat, and a writing-style profile Quick can build from your messages. Every one has an on/off toggle and **Manage permissions**, with the same three access levels as connectors, and you can set individual operations within a tool separately.

On the check date, every system tool starts on, with every write operation on Ask each time. A change applies at once, to open chats and to agent runs.

Two worth understanding properly:

- **Code execution** runs your Python or JavaScript inside a sandbox with no network access, with common libraries already installed. It's for analysis and charts, not development: the sandbox blocks common coding commands, which is what coding agents are for.
- **Web search, URL fetching, file downloads and the remote managed browser** run in AWS's cloud, not on your machine. A page fetch can come back as a cached copy, and your company's proxy and web filters don't see these requests. If that matters to your security team, [Chapter 7](/guides/aws-quick-desktop/rolling-it-out-at-work) covers how admins turn them off.

Browser automation in **your own** browser is separate: switch on **Use my existing browser** in Settings, which uses remote debugging ([Chapter 1](/guides/aws-quick-desktop/install-and-sign-in) explains the trade-off).

## Local connectors: your own MCP servers

A local connector is an MCP server added through the desktop app. It's the fastest way to give Quick a tool of your own: a database, an internal API, a script you've already wrapped as MCP. Go to **Customize > Connectors > Create > Local connector** and pick one of three types:

- **Local** runs the server as a command on your computer. Fill in a name, the command (`python`, `npx`, `node`, `uvx` and so on), arguments, a description and any environment variables. The startup timeout is 5 to 300 seconds, 30 by default.
- **Import** reads an MCP configuration file you already have, for example from Kiro (`~/.kiro/settings/mcp.json`) or Claude Code, and adds the servers it finds. It also shows compatible tools it detects on your system.
- **Remote** connects to a server at a URL over HTTP, with optional headers (an `Authorization` header, say) whose values you can store as secrets in your system keychain. (One AWS page shows a single Token field here instead, so your version of the form may differ.)

Pasting a standard MCP JSON configuration also works: the form fills itself in. A minimal one looks like this (swap in your own server's module and settings):

```json
{
  "mcpServers": {
    "sales-db": {
      "command": "python",
      "args": ["-m", "my_sales_db_mcp"],
      "env": { "SALES_DB_PATH": "~/data/sales.sqlite" }
    }
  }
}
```

Things that trip people up:

- **The description is not optional in practice.** Like a skill's description, it's how Quick decides when to reach for the server. Say what the tools do and when to use them.
- **Environment variables don't carry over.** A server gets only a small allowed set from your system (your PATH, proxy and certificate settings). Anything else, like an API token, goes in the server's environment variables, marked as a secret. Unmarked values are stored as plain text on your computer.
- **On a Mac, Quick uses your login shell's PATH** to find a command like `uvx`. If a command works in your terminal but not in Quick, try the full path to the executable.
- **No OAuth for local connectors.** The desktop app has no way to keep or refresh tokens for them. For a URL server that needs authentication, use a header with an API key.
- **It's yours alone, and only while your computer is on.** You can attach a local MCP server to a schedule, but a run that needs it while the laptop is asleep won't get it.

When a local server misbehaves: check the command and arguments, that the program is installed, the environment variables and the timeout. For a remote one, check the URL, that the server is up, the authorization header and your network. For an imported one, check the file path and that the original app is still installed.

## Cloud MCP servers for a team

To give a whole team the same MCP server, on every device and in routines that run while laptops are closed, set it up as a cloud connector: **Create > Cloud connector**, then Model Context Protocol (MCP). On the check date this needs an Enterprise subscription, and the server must be reachable over the network: on the public internet, or privately through a VPC connection in your AWS account. Local stdio servers can't be cloud connectors.

Authentication can be OAuth on behalf of each user, a service credential, or none. If the server's authorisation server supports dynamic client registration, Quick registers itself and you enter nothing. Quick discovers the server's tools and lists each as an action you review and switch on.

The limits that shape a cloud MCP server, on the check date:

- **Every MCP call has a fixed five-minute timeout.** Anything slower fails with an HTTP 424. Long jobs need to return quickly and report progress another way.
- **No step-up authorisation.** If a server later asks for more scopes, you re-authorise the whole connection.
- **At most 100 tools per server.** Beyond that, only the first 100 are registered.
- **No custom HTTP headers.**
- **Custom connectors don't update themselves.** When the server's tools change, the owner opens the connector and chooses **Sync** (the built-in MCP connectors update on their own twice a month). Custom connectors over a VPC connection can't sync at all; delete and recreate them.

One failure is common enough to name: tools are discovered fine, then publishing stops with **Creation failed**, sometimes after hanging for a few minutes. The cause is usually a tool schema written in old JSON Schema style, with `"required": true` inside a property. Quick wants JSON Schema Draft 7 or later, where `required` is a list of property names next to `properties`. Fix the server, then delete and recreate the connector.

## Coding agents

A coding agent is a developer tool on your computer (Kiro and Claude Code are the usual ones) that Quick can hand programming work to. Quick talks to them over the Agent Client Protocol (ACP). They only work from the desktop app, never the phone, and only while that computer is on.

To add one: **Customize > Connectors > Create > Coding agent**. The **Built-in** tab lists ready-made coding agents such as Kiro; there's no command to type, but the agent itself must already be installed. If yours isn't listed, **Create your own** lets you give the launch command. If you ask Quick for a coding task with nothing connected, it offers to connect the coding agents it finds on your machine, or a link to download Kiro CLI.

::diagram D18

How a handoff works:

1. You research and plan in a normal Quick chat.
2. You hand it over, or chat with the coding agent directly. Quick writes a **handoff brief**.
3. The coding agent gets the brief, any instructions you add and the answers you approve. **It does not get the rest of your Quick data.** It uses its own settings, steering files and MCP connections on your computer.
4. It can ask questions while it works; you answer and steer from Quick. Quick can run several sessions at once, and pick up sessions you started outside Quick.

Settings to check before you trust it with a repository:

- **MCP server forwarding** decides which of your Quick MCP servers the coding agent can use too. The default is **None**. Choose specific servers rather than All enabled.
- **Override path** sets where the agent works. Leave it empty and it works in the current conversation's workspace.
- **For Kiro**, pick one of three presets (**Supervised**, **Trust all**, **Read-only**), or go tool by tool with Off, Ask and Auto. With the shell on Ask, you can let it run read-only commands like `ls`, `git status` and `git log` without asking; it still asks before anything that changes files or starts a program. **Allowed paths** lists folders it may edit without asking.
- **Claude Code runs with full access.** It lacks support for ACP permission enforcement, so the Kiro-style controls don't apply. Only connect it on a machine and repository where that's acceptable.

AWS's own advice is to add only coding agents your organisation approves, and that you're responsible for what a registered coding agent does with your data. Take that literally on a work laptop.

**Kiro with your Quick sign-in.** If your company signs in to Quick through IAM Identity Center and your admin has set it up, Kiro inside Quick can use your Quick sign-in, with no separate Kiro login. On the check date that needs desktop app version 1.1.4053 or newer, Kiro CLI 3.0.0 or newer and a Kiro subscription. If Kiro asks you to sign in anyway, the setup isn't complete; that's one for your admin.

## Going the other way: Quick inside Kiro CLI

You can also do the reverse and give Kiro CLI access to Quick, so the terminal can read and change your Quick documents and Spaces. This is in preview on the check date, and Kiro gets exactly your Quick permissions, no more. Your administrator gives you your account's Quick MCP server URL, then:

```bash
kiro-cli mcp add --name quick --url "$QUICK_MCP_URL" --scope global
kiro-cli chat
```

Inside the chat, run `/mcp`. It shows that the Quick server needs a sign-in; open the link, sign in to Quick in your browser, and run `/mcp` again to confirm it's connected. Then ask it something like "What documents are in my Quick spaces?" If `/mcp` doesn't show the server at all, turn on MCP support in Kiro's settings.

## Choosing between them

| You want to... | Use |
|---|---|
| Read and act in a SaaS tool your team uses | A cloud connector from the catalog |
| Give your whole team a custom tool, on every device and in routines | A cloud MCP connector |
| Try your own MCP server today, just for you | A local connector |
| Reuse the MCP servers you already set up for Kiro or Claude Code | A local connector, **Import** |
| Write, refactor or test code in a real repository | A coding agent |
| Analyse a spreadsheet or draw a chart | Nothing to add: the code execution system tool |
| Work with Quick from your terminal | Quick as an MCP server in Kiro CLI |

## FAQ

**Can AWS Quick use MCP servers?**
Yes, two ways. On the desktop app, add a local connector for a server on your computer or at a URL; it's yours alone. For a server shared across devices and people, set it up as a cloud MCP connector, which needs an Enterprise subscription on the check date.

**Why does an MCP tool keep asking for approval?**
Quick treats an MCP tool as a write unless the server marks it read-only with the readOnlyHint annotation, and write tools default to Ask each time. Mark read tools on the server, or change that tool to Always allow if the connector owner lets you choose.

**What is the MCP timeout in AWS Quick?**
On the check date, MCP operations in a cloud connector have a fixed five-minute timeout and fail with HTTP 424 beyond it. A local connector's startup timeout is separate and can be set from 5 to 300 seconds.

**Does a coding agent see all my Quick data?**
No. It receives the handoff brief Quick prepares, the instructions you add and the answers you approve. It uses its own settings and MCP connections on your computer, plus any Quick MCP servers you choose to forward.

**Can I use Claude Code as a coding agent?**
Yes. Pick it on the Built-in tab if it's listed there, or add it with Create your own. Claude Code lacks support for ACP permission enforcement, which leaves it with full access, unlike Kiro, whose tool presets and allowed paths do apply.

**Do connectors work in the mobile app?**
Cloud connectors do, on web, mobile and desktop. Local connectors and coding agents only work through the desktop app, while that computer is on and connected.

## Sources
- [Work with integrations](https://docs.aws.amazon.com/quick/latest/userguide/working-with-integrations.html)
- [Connectors (tool permissions, MCP servers, coding agents)](https://docs.aws.amazon.com/quick/latest/userguide/integrations-connectors.html)
- [Local connectors](https://docs.aws.amazon.com/quick/latest/userguide/local-connectors.html)
- [Model Context Protocol (MCP) integration](https://docs.aws.amazon.com/quick/latest/userguide/mcp-integration.html)
- [Coding agents](https://docs.aws.amazon.com/quick/latest/userguide/coding-agents.html)
- [Connecting to AWS Quick from Kiro CLI (preview)](https://docs.aws.amazon.com/quick/latest/userguide/kiro-cli-connect.html)
- [Built-in system tools](https://docs.aws.amazon.com/quick/latest/userguide/system-tools.html)
- [Supported integrations](https://docs.aws.amazon.com/quick/latest/userguide/supported-integrations.html)
- [Security, privacy, and architecture of AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html)
- [Troubleshooting](https://docs.aws.amazon.com/quick/latest/userguide/desktop-troubleshooting.html)
