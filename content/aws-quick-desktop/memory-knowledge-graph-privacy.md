---
slug: memory-knowledge-graph-privacy
chapter: 7
short: Memory, knowledge graph and privacy
title: AWS Quick Memory, Knowledge Graph and Privacy | Balram R.
description: What AWS Quick remembers about you, how its knowledge graph is built, how to edit or delete both, what Incognito really does, and how long data is kept.
published: 2026-12-02
modified: 2026-12-02
---

# Memory, the knowledge graph and privacy in AWS Quick

AWS Quick gets more useful the more it knows about your work, and that's exactly what makes people nervous about it. The good news is that what it knows is split into a few clear stores, each of which you can see, edit and delete. This chapter goes through each one, what Incognito really does, what AWS says it does with your data, and how long everything is kept.

## Three things Quick knows about you

::diagram D19

- **Memories** are facts and preferences: "prefers tables", "works on the launch team", "writes the status update on Fridays". Quick picks them up from your chats, and each agent keeps its own.
- **The knowledge graph** is a map of the people, projects, organisations, meetings, documents and decisions in your work, and how they connect. It's built from your connected apps and from folders where you've allowed extraction, and every agent shares it.
- **The search index** is the content you've chosen to upload: Spaces, and granted folders with full file context switched on. That's what lets Quick quote a document from your phone.

All three live in your AWS Quick account, separate from everyone else's, not on your laptop. Memories and the knowledge graph share a 2 GB allowance on the check date. You reach the first two from **My context** in the account menu.

## Memories

Each memory records where it came from: **Told** (you said it outright) or **Learned** (Quick inferred it). It also shows a confidence score, how often it's been used and its source, with a timeline of what Quick used to form it.

You can filter memories by agent, type (procedures, preferences, profile facts and so on), and Told or Learned, and sort by date, confidence or use. On any memory you can:

- **Boost** it to full confidence, so Quick relies on it first.
- **Edit** it. Better than deleting and teaching again when one detail is wrong.
- **Forget** it. You're asked for a reason (**Outdated**, **Too specific**, **Never said this** and others), which helps Quick avoid learning it again.

Two things that surprise people. First, **memories are per agent.** Telling the built-in Quick agent you like bullet points doesn't change how your meeting-prep agent writes. Only the knowledge graph is shared. Second, **answers show the memories they used.** When a memory shaped an answer, it appears in that answer's Sources, where you can boost or remove it on the spot. That's the easiest place to catch a wrong one.

The surest way to get good memories is to state them plainly instead of hoping they're inferred. Something like this, once, in a normal chat:

```text
Please remember these about me:
- I lead a team of six and report to the head of marketing.
- I prefer answers as short bullet points, with a table when comparing options.
- My working hours are 9:00 to 17:30, Monday to Friday.
- Never send anything on my behalf without showing me the draft first.
```

At the far end, memory settings have a main switch that stops Quick learning from your chats, and **Forget all memories**, which deletes every one of them. That can't be undone. It leaves the knowledge graph alone.

## The knowledge graph

The graph is what lets Quick answer "what's happening with the launch?" by pulling in the right people, the latest meetings, the relevant documents and the channels where it's discussed. It grows from two places:

- **Your connected apps**, while **Auto-ingest from integrations** is on.
- **Folders** where you've switched on knowledge graph extraction ([Chapter 1](/guides/aws-quick-desktop/install-and-sign-in) explains the three folder switches).

Open **My context > Knowledge graph** to explore it. Entities are dots, colour-coded by category and sized by how connected they are. You can search by name, switch between the most-connected view and a **Communities** view of clusters, and choose how many dots (50 to 1,000) and lines (100 to 2,000) to draw so a big graph stays fast.

Selecting an entity opens its details: its name and category (both editable), an AI summary you can **Regenerate**, the entities it's connected to, the **source files** and messages it came from, **Ask** to start a chat about it, and **Delete**, which removes it and all its connections for good.

**Keeping extraction in check.** Extraction uses part of your monthly allowance. Next to **Add folder** in **Customize > Knowledge**, a setting lets you pause extraction once it reaches a percentage of your monthly total, or turn extraction off. For each folder you can also write extraction instructions (which kinds of entity to focus on), and limit which files are read by age, extension or exclude patterns like `node_modules`. Rebuilding a large folder's index from scratch can need budget approval.

## Removing what Quick knows

When something is wrong or unwanted, start with the smallest fix that works. The big switches can't be undone.

::diagram D20

- **One wrong fact about you:** edit or forget that memory.
- **One wrong person or project:** fix its name or category, or delete the entity.
- **A whole source you don't want in there:** turn off extraction for that folder, or narrow auto-ingest. Do this *before* any reset, or the graph will rebuild the same entities.
- **Everything:** **My context > Configuration > Reset knowledge graph**, then type `reset` to confirm. This wipes every entity and relationship, but not your files, memories or connections. If auto-ingest stays on, Quick will build a new graph over time.

## Incognito

Incognito is a private chat on the desktop app. Switch on **Incognito** (top right of the chat) **before you type anything**: once a chat has messages, its privacy setting is locked.

Inside an Incognito chat:

- Quick doesn't read or write long-term memory or the knowledge graph, and doesn't personalise from past chats.
- It still follows the conversation turn by turn, and can still search files you've already indexed.
- The chat doesn't appear in your recent conversations, and its contents are deleted when you leave.

The exception that matters at work: **where your administrator delivers chat logs to the company's own storage, Incognito chats go there too**, along with all your other chats. Incognito keeps a conversation out of Quick's memory of you. It doesn't hide it from your employer.

## Privacy controls

**Settings > Privacy controls** holds the switches that decide what Quick collects in the first place:

- whether Quick **learns from your conversations** (memories)
- whether it **searches your conversation history** when answering
- whether it **extracts entities from your connected services** (the knowledge graph)

From the same tab you can view, edit and delete individual memories. One more to know about: among the system tools, the **Engram Builder** studies your writing in messages and chats to build a style profile so Quick can write like you. Like any system tool, you can switch it off under **Customize > Connectors** ([Chapter 6](/guides/aws-quick-desktop/connectors-mcp-coding-agents)).

## What AWS does with your data

From AWS's security page for the desktop app (written for organisation accounts), on the check date:

- **Not used for training.** None of your chats, files or personal context goes into training or improving AWS's AI models.
- **Separate and encrypted.** Your chats, memory, knowledge graph, Library, skills and uploaded folder content are kept apart from other users' data and encrypted at rest. Organisations can add their own encryption keys for some of it.
- **Voice isn't recorded.** Voice mode keeps a text transcript, the same as typed chat, but not the audio.
- **Processing can cross Regions.** The AI models and web search may run in other AWS Regions than the one where your account lives.
- **Some requests leave from AWS, not your machine.** Web search, page fetches, file downloads and the remote browser go out from AWS's infrastructure.
- **Your laptop holds a little.** Settings, folder permissions, logs and cached previews sit in the app's folder, which the app doesn't encrypt itself; sign-in tokens and MCP secrets go in your system's credential vault. Use full-disk encryption, and delete the folder when you hand a machine on, because signing out doesn't clear it.

## How long things are kept

::diagram D21

On the check date:

| What | Kept for |
|---|---|
| Chats that aren't pinned or in a folder | 365 days |
| Pinned chats | 750 days |
| Chats in a folder | 750 days |
| Files attached to a chat | Deleted with their chat after 365 days of inactivity |
| Scheduled task run history | 365 days |
| Files your custom agents produce | 365 days |

The practical rule: **if you'll want a chat next year, pin it or file it.** Some plans keep chats longer, so check the [usage limits page](https://docs.aws.amazon.com/quick/latest/userguide/usage-limits.html) for yours. In a company account, AWS also documents what happens to your data when an administrator removes your user, and your administrator sets how long any chat logs they collect are kept.

## A five-minute privacy check

Worth doing once after your first week, then every month or so:

1. **My context > Memories.** Filter to **Learned** and forget anything wrong or too personal, with a reason.
2. **My context > Knowledge graph.** Search for a few people and projects. Delete or fix anything that shouldn't be there, and check the source files of anything surprising.
3. **Customize > Knowledge.** Check which folders have full file context or extraction on, and switch off any you don't need.
4. **Settings > Privacy controls.** Make sure the three switches match what you want.
5. **Pin or file** the chats you'll need after a year.

## FAQ

**Does AWS Quick use my data to train AI models?**
No. AWS's security page for the desktop app (written for organisation accounts) says it doesn't train or improve its AI models on your chats, files or personal context.

**Can I see what AWS Quick remembers about me?**
Yes. Open My context from the account menu. Memories shows each fact with whether you told it or Quick learned it, its confidence and its source, and you can boost, edit or forget each one.

**Does Incognito hide a chat from my company?**
No. Incognito keeps the chat out of your memory, knowledge graph and recent chats, and deletes it when you leave. Where your administrator delivers chat logs to company storage, Incognito chats are included.

**How do I reset the AWS Quick knowledge graph?**
From the account menu choose My context, then Configuration, then Reset knowledge graph, and type reset to confirm. It's permanent and removes every entity and relationship, but not your files, memories or connections.

**Are memories shared between agents?**
No. The built-in Quick agent and each custom agent keep their own memories. The knowledge graph is the part every agent shares.

**How long does AWS Quick keep my chats?**
On the check date, 365 days for chats that aren't pinned or filed, and 750 days for pinned chats and chats in a folder. Some plans keep them longer.

## Sources
- [Memory and response personalization (chat)](https://docs.aws.amazon.com/quick/latest/userguide/using-quick-chat.html#chat-memory)
- [Your knowledge graph and My context](https://docs.aws.amazon.com/quick/latest/userguide/knowledge-graph.html)
- [Knowledge (local folders, indexing and extraction)](https://docs.aws.amazon.com/quick/latest/userguide/knowledge.html)
- [Settings (privacy controls)](https://docs.aws.amazon.com/quick/latest/userguide/settings.html)
- [Built-in system tools](https://docs.aws.amazon.com/quick/latest/userguide/system-tools.html)
- [Security, privacy, and architecture of AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html)
- [Usage limits](https://docs.aws.amazon.com/quick/latest/userguide/usage-limits.html)
