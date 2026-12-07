---
slug: troubleshooting-and-limits
chapter: 9
short: Troubleshooting and limits
title: AWS Quick Desktop Troubleshooting and Limits | Balram R.
description: Fixes for the AWS Quick desktop problems people hit most (sign-in, connectors, folders, routines, MCP, apps) and the full usage limits table, dated.
published: 2026-12-02
modified: 2026-12-06
---

# Troubleshooting AWS Quick on desktop, and its limits

When AWS Quick doesn't do what you expected, the cause is nearly always one of a handful of things: a connection that's signed out, a folder that isn't granted, a computer that was asleep, a tool that's waiting for your approval, or a limit. This chapter is the reference for all of them: a way to narrow the problem down, fixes by symptom, where the logs are, and every documented limit, with the date it was checked.

## Narrow it down first

::diagram D25

Before changing anything, work out which layer failed. Five questions, in this order, find most problems:

1. **Did it run at all?** For anything scheduled, open **Mission Control** and look at the run. A skipped or failed run says why.
2. **Did it need your computer?** Local files, your browser, local code, a local MCP server or a coding agent all need the machine on, with the app running and connected.
3. **Is the connection signed in?** **Customize > Connectors** shows each connector's status. Look for anything that needs a sign-in or says **Not synced**.
4. **Was the tool allowed?** A tool on **Ask each time** waits for you, and an approval expires after 12 hours. A tool on Always deny, or restricted by your admin, never runs.
5. **Was the request clear enough?** If it ran, had access and still got it wrong, the instructions or the mode are the problem, not the setup.

::diagram D26

## Fixes by symptom

### Installing and signing in

| Symptom | Try this |
|---|---|
| macOS says the developer can't be identified | **System Settings > Privacy & Security**, then **Open Anyway** |
| Windows SmartScreen stops the installer | **More info**, then **Run anyway** |
| The app won't open | Restart the computer, check the system requirements and free disk space. Last resort: delete the `.quickwork` folder in your home folder and reinstall, which wipes all local settings, folder grants and local connectors |
| Sign-in fails only on the office network or VPN | The Quick domains may be blocked, or encrypted traffic is being inspected. Your network team needs the domain list on the security page. If it persists, export diagnostics for AWS Support |
| The browser sign-in finishes but the app never continues | Something is blocking the app's temporary local listener on port 18080, often endpoint security software |
| An error saying enterprise sign-in isn't set up for your account | Update the app to 1.1.4053 or newer. If it still appears, your admin hasn't finished turning on desktop access |
| Sign-in fails with an HTTP 504 | A temporary timeout. Sign in to Quick in your browser first, then try the app again |
| You're signed out much more often than every 30 days | If your company uses its own identity provider setup for desktop, it may not be issuing refresh tokens. That's for your admin |

### Connections and folders

| Symptom | Try this |
|---|---|
| An email, calendar or messaging connection fails | Disconnect and reconnect it in **Customize > Connectors**, check your permissions in that service, check your internet |
| A connection shows **Not synced** | Check your connection, then disconnect and reconnect. If it won't clear, the service itself may be having an outage |
| Quick can't find a file | Make sure its parent folder is listed in **Customize > Knowledge**. Quick can read a newly added folder at once; indexing catches up in the background |
| Search finds nothing in a folder | Check that full file context is on for the folder, its status says **Up to date**, the file is under the maximum size, and no exclude pattern matches it |
| The desktop app is using a lot of memory | Index fewer folders, lower **Maximum parallel tasks** in Settings, and restart to clear the cache |

### Answers, speed and agent hours

| Symptom | Try this |
|---|---|
| Answers are slow | Switch to Fast, turn thinking effort down to Low or Off, close apps you don't need, and check your connection |
| A big custom agent keeps failing partway | Try Balanced or Smart before rewriting it, then run it by hand and watch where it stops |
| Quick says you've used your allocation for now | That's the session limit, a protection that spreads your monthly agent hours over time. It recovers gradually. Check your session usage on the **Account** tab in Settings |
| Agent hours are going faster than expected | Cut the number of routines (each run costs hours), and keep simple tasks on Fast, with thinking switched Off |
| A long chat has become muddled | Use `/compact` or **Summarize**, or start a new chat and attach what matters |
| Code fails because a Python package is missing | The code sandbox only has its pre-installed packages, and installing more isn't supported. Hand real development to a coding agent |

### Routines, agents and flows

| Symptom | Try this |
|---|---|
| A routine didn't run | Check it's switched on in **Routines**, then look for a skipped or failed run in **Mission Control**. If it needs a local tool, your computer had to be on with the app running and connected at that moment |
| A routine ran but the result is wrong | Read its instructions and its Uses list on the **Routines** page, try a stronger mode (Balanced or Smart), and run it by hand to watch what it does |
| A routine is stuck | It's probably waiting on an approval. Mission Control shows it under the items that need you |
| A flow run says Skipped | Something it needed was missing when it was due, most often the desktop app for a step that uses local files, the browser or a local connector |
| A flow failed partway | Have Quick repair the step that broke, then run it again. It restarts from the first step, so check nothing early on runs twice |
| A flow won't publish | Publish every skill it uses first, and check whether your admin requires approval |

[Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control) covers routines and Mission Control in depth, and [Chapter 5](/guides/aws-quick-desktop/flows) covers flows.

### MCP servers and coding agents

| Symptom | Try this |
|---|---|
| A local MCP server won't start | Check the command, that the program is installed, the arguments, the environment variables, and raise the startup timeout |
| A remote MCP server won't connect | Check the URL, that the server is running, the authorization header, and your network and firewall |
| An imported MCP setup doesn't work | Check the path to the configuration file, and that the app it came from is still installed |
| A cloud MCP connector says **Creation failed** at publish | A tool schema uses old JSON Schema syntax. Make `required` a list of property names at the top of the schema, then recreate the connector |
| A cloud MCP call fails with HTTP 424 | It took longer than the fixed five-minute limit |
| A cloud MCP call fails with 403 `insufficient_scope` | Step-up authorisation isn't supported. Re-authorise the whole connection |
| Kiro wants its own sign-in | Your Quick sign-in wasn't passed through to Kiro. Your admin needs to check the Kiro sign-in setup |
| Kiro stops partway through a session | Quick wasn't able to renew Kiro's session; open a fresh chat with Kiro |

[Chapter 6](/guides/aws-quick-desktop/connectors-mcp-coding-agents) explains how connectors and coding agents work.

### Browser, voice and apps

| Symptom | Try this |
|---|---|
| Browser tasks fail | Check that **Browser Automation** is on in **Customize > Connectors**. If you use your own browser, finish the remote-debugging setup and test it; otherwise make sure a supported browser is installed |
| Voice mode can't hear you | Give AWS Quick microphone access in your system settings |
| There's no voice mode button | Update the app. Your admin may have turned voice mode off, and on the check date it's only in two US Regions |
| The App builder stops responding after a refused prompt | A safety filter can misfire. Close the editor, give it 15 to 20 minutes so the session expires, then reopen the app |
| App builder prompts fail with no error | The builder streams over a live connection, so an unstable network makes prompts drop silently |
| An App's charts break after a dataset change | Apps refer to columns by their exact names and types. Reopen the app, have the builder update the visuals, and publish again |

## Logs and getting help

::diagram D27

When you need help, export diagnostics first:

- **From the app:** **Settings > Advanced**, pick a time range, then **Export Diagnostics**. If you can't get past sign-in, the sign-in screen can export logs too.
- **If the app won't open,** the logs are on disk: on a Mac in `~/Library/Logs/QuickWork/` and `~/Library/Application Support/QuickWork/`, on Windows in `%APPDATA%\QuickWork\` and `%APPDATA%\QuickWork\logs\`.

Then send them to the right place: your IT administrator for anything about company sign-in, permissions or a restricted feature, and AWS Support for everything else.

## The full usage limits table

These are the limits AWS documents for Quick, **checked on 2 December 2026**. They apply on web, desktop and mobile unless marked otherwise, and they change, so check the [usage limits page](https://docs.aws.amazon.com/quick/latest/userguide/usage-limits.html) before planning around one.

| Area | Limit | Value |
|---|---|---|
| Running at once | Chat sessions running at the same time | 3 |
| Running at once | Agent runs at the same time, per user | 30 |
| Running at once | Tools one agent can run at once | 20 |
| Running at once | How long an approval stays valid | 12 hours |
| Storage | File attached to a message | 50 MB |
| Storage | Reference file | 50 MB |
| Storage | One generated artifact | 500 MB |
| Storage | All your artifacts together | 50 GB |
| Storage | Memory plus knowledge graph | 2 GB |
| Retention | Chats not pinned or in a folder | 365 days |
| Retention | Pinned chats | 750 days |
| Retention | Chats in a folder | 750 days |
| Retention | Scheduled task run history | 365 days |
| Retention | Custom agent artifacts | 365 days |
| Routines | Routines (scheduled tasks) per user | 20 |
| Routines | Shortest gap between runs | 15 minutes |
| Routines | Scheduled task instructions | 50,000 characters |
| Agents and skills | Custom agents (installed plus drafts) | 100 |
| Agents and skills | Files attached to one custom agent | 1 GB in total |
| Agents and skills | Custom agent instructions | 50,000 characters |
| Agents and skills | Skills per user | 1,000 |
| Agents and skills | One skill | 6 MB |
| Connectors | Installed connectors | 100 |

## Other limits worth knowing

These come from the pages for each feature, on the same date.

| Feature | Limit |
|---|---|
| Chat attachments | 20 files at once; 10 MB per image or spreadsheet, 50 MB per other document; 665,000 characters of text in total; no audio or video |
| Spaces | 10,000 files and 10 GB per Space; 500 MB per PDF, Word or PowerPoint file, 50 MB for other types; 20 linked resources of each type |
| Local folders | Changes picked up on a fixed 30-minute scan (or **Sync now**); a fixed maximum file size for every folder |
| Feed | Search covers the last 7 days |
| Background tasks | 1 to 20 at once, set by **Maximum parallel tasks** |
| Voice mode (preview) | Ends after 15 minutes without a new turn; only in the two US Regions, Oregon and N. Virginia |
| Local MCP servers | Startup timeout from 5 to 300 seconds, 30 by default |
| Cloud MCP connectors | Fixed five-minute timeout per call; up to 100 tools per server; no custom headers |
| Flows (checked 6 December 2026) | 100 flows owned per person, 10,000 per account; up to 50 inputs and 50 outputs per flow |
| Apps | Four Regions; 8 dashboard visuals per app; 350 KB per stored value; 255-character storage keys; up to 50,000 rows per live visual; no source code export |

Plans differ in agent hours and storage, and those numbers change more often than anything above. The [AWS Quick pricing page](https://aws.amazon.com/quick/pricing/) has the current allowances.

## FAQ

**What are the AWS Quick usage limits?**
On 2 December 2026: 3 chat sessions at once, 30 agent runs at once, 20 scheduled tasks with at least 15 minutes between runs, 50 MB per attached file, 100 custom agents, 1,000 skills and 100 connectors per user, among others. The full table is above.

**Why didn't my AWS Quick routine run?**
Check it's switched on in Routines, and look in Mission Control for a skipped or failed run. Routines run in the cloud, but a run that needs your computer (local files, the browser or local code) only happens if the computer is on with the app running and connected at that time.

**Where are the AWS Quick desktop logs?**
Export them from Settings, Advanced, Export Diagnostics. If the app won't open, they're in Application Support and Logs under QuickWork in your Mac's Library folder, or under QuickWork in the AppData Roaming folder on Windows.

**Why does Quick say I've used my allocation?**
You've hit the session limit, which spreads your monthly agent hours over time so you don't use them all at once. It recovers gradually. Lighter modes and fewer routines help.

**How long does an approval wait in AWS Quick?**
On the check date, an approval stays valid for 12 hours. After that, Quick asks again.

**Is it safe to delete the .quickwork folder?**
Only as a last resort. It removes every local setting, folder grant and local connector, so you'll need to set those up again. Your chats, memory and agents are in your AWS Quick account and aren't affected.

## Sources
- [Troubleshooting (AWS Quick on desktop)](https://docs.aws.amazon.com/quick/latest/userguide/desktop-troubleshooting.html)
- [Usage limits](https://docs.aws.amazon.com/quick/latest/userguide/usage-limits.html)
- [Troubleshooting enterprise sign-in](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-setup-troubleshooting.html)
- [Ask questions, explore data, and get insights with chat](https://docs.aws.amazon.com/quick/latest/userguide/using-quick-chat.html)
- [Organize, collaborate, and share resources with spaces](https://docs.aws.amazon.com/quick/latest/userguide/working-with-spaces.html)
- [Knowledge](https://docs.aws.amazon.com/quick/latest/userguide/knowledge.html)
- [Connectors](https://docs.aws.amazon.com/quick/latest/userguide/integrations-connectors.html)
- [Model Context Protocol (MCP) integration](https://docs.aws.amazon.com/quick/latest/userguide/mcp-integration.html)
- [Using voice mode (Preview)](https://docs.aws.amazon.com/quick/latest/userguide/using-voice-mode.html)
- [Limitations of apps](https://docs.aws.amazon.com/quick/latest/userguide/apps-limitations.html)
- [Setting up Kiro to use AWS Quick sign-in](https://docs.aws.amazon.com/quick/latest/userguide/desktop-kiro-sign-in.html)
- [AI and agent security in AWS Quick](https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html)
- [AWS Quick pricing](https://aws.amazon.com/quick/pricing/)
