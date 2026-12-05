---
slug: chat-spaces-library-apps
chapter: 2
short: Chat, Spaces, Library and Apps
title: AWS Quick Chat, Spaces, Library and Apps Guide | Balram R.
description: How to get better answers from AWS Quick chat on desktop, what the feed does, and when to use Library, a Space or an App. Commands, limits and two builds.
published: 2026-12-02
modified: 2026-12-02
---

# Chat, Spaces, Library and Apps in AWS Quick

Most of your time in AWS Quick goes on four surfaces: the chat, the feed, the Library and Spaces, with Apps for the moments when a chat isn't the right shape. This chapter is about using them well day to day: the composer controls that change an answer, the commands worth memorising, how the feed decides what you see, and where each kind of content belongs.

## The composer: four choices before you type

Every answer depends on four choices you make in the chat box, usually without noticing.

1. **The agent.** The picker shows Quick, the built-in agent (some AWS pages call it My Assistant), and any agents you've made or been given. A custom agent brings its own instructions and sources; [Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control) covers those.
2. **The mode and thinking effort.** Fast, Balanced or Smart, plus a thinking dial (Off, Low, Medium, High) on Balanced and Smart. Heavier settings use agent hours faster. Fast skips extended thinking entirely.
3. **What the answer may draw on.** This is the scope control, and it matters more than most people realise.
4. **Context you attach.** Files, a local folder, a Space, or a document already open in a tab.

::diagram D13

The scope has three settings for the built-in Quick agent:

- **General knowledge** uses the model alone, with none of your data. Good for drafting from scratch or explaining a concept, when you don't want your files pulled in.
- **Specific data and apps** limits the answer to the Spaces, knowledge bases, dashboards, datasets or actions you pick with **Choose resource**.
- **All data and apps** lets Quick use everything you can reach, plus the web if web search is on.

A custom agent that comes with its own sources works differently: its own resources are fixed, and you can add more on top but not take its own away. You can set a default scope for My Assistant in your preferences, so every new chat starts the way you like.

**Web search** is the globe in the composer. It's on by default where your admin allows it, and you can switch it off for a single question. Web results are cited like anything else.

**Attaching files.** Up to 20 files at once. Images and spreadsheets can be up to 10 MB each, other documents up to 50 MB, and everything together has to come to under 665,000 characters of text. Audio and video can't be attached. Files you attach are deleted along with the chat after a year without activity. For anything bigger, or anything a team will reuse, put it in a Space instead.

## Commands and controls worth learning

Type `/` at the start of a message for the command menu:

| Command | What it does |
|---|---|
| `/goal` | Hands Quick a job rather than a question. It keeps going, checks its own work and reports back when done. |
| `/clear` | New conversation, fresh context. The old one is saved, not lost. |
| `/compact` | Squeezes a long conversation down to free context. |
| `/mode` | Changes the mode and thinking effort. |
| `/skills` | Lists the skills you can use. |
| `/connectors` | Shows and manages your connectors. |
| `/export` | Saves the conversation as Markdown or PDF. |
| `/rename`, `/copy`, `/help` | Rename the chat, copy the last answer, list every command. |

Type `@` to point at a specific agent, an item, or a person from your knowledge graph.

The controls that change how you work, in rough order of usefulness:

- **Send to background.** While Quick is answering, push the task to the background and carry on in another chat. You get a notification when it's done. Follow-up messages typed while it works wait in a queue, and you can send or drop each one.
- **Plan mode** (desktop). For a big multi-step job, Quick writes a step-by-step plan first, and you can edit it before anything runs. Use it whenever the cost of a wrong first step is high: a document built from many files, a long analysis, a code change across a project.
- **Deep research.** Ask Quick to research something thoroughly and it works across many sources, showing a plan card with live progress, and ends with a report.
- **Edit, retry and branches.** Edit an earlier message and rerun it, or retry the last answer. Each version is kept as a branch, so you can flip between them and compare.
- **Context used.** A meter that fills as the chat grows. When it's high, choose **Summarize** (or `/compact`) or start fresh.
- **Session tabs** (desktop). Documents and artifacts open in tabs beside the chat. Turn on selection mode to pick out a paragraph, image or table and feed just that into your next message.
- **Incognito** (desktop). A private chat that neither reads nor writes memory or the knowledge graph and disappears when you leave it. Switch it on before your first message: once a chat has messages, its privacy setting is locked. [Chapter 6](/guides/aws-quick-desktop/memory-knowledge-graph-privacy) has the full picture, including one important exception for company accounts.
- **AFK recap** (desktop). Step away during a long task and Quick summarises what happened in that chat while you were gone.

One thing chat can't do: you can't share a conversation with someone else. Export it, or share the artifact it made.

## Voice mode

Voice mode, in preview on the check date, lets you talk to Quick and hear the answer. It's on the desktop app and the iOS and Android apps, and uses the same agents, sources and permissions as typed chat.

- On desktop there are two icons that look alike. **Voice mode** is a spoken conversation. The **microphone** is dictation: it types what you say into the box.
- When Quick wants to send, publish or change something, an approval card appears and you tap it. You can't approve out loud yet.
- A session closes after 15 minutes without a new turn.
- Quick keeps a text transcript, like a typed chat, but not the audio.
- On the check date it only runs in two US Regions (N. Virginia and Oregon). If you don't see it, update the app or ask whether your admin has turned it off.

## Checking an answer

Every claim in an answer carries a numbered citation. Click the number to see the source's title, link and the snippet used; **Sources** at the end lists them all. When an answer leans on something Quick remembers about you, that memory appears in Sources too, and you can boost it or remove it right there.

For answers built from dashboards or datasets, open the **Explanation**. It shows where the numbers came from, which filters were applied, what Quick assumed, how it calculated, and for datasets the actual SQL. If a number matters, read the assumptions before you repeat it.

A good habit for anything going to someone else: open two citations at random and check they say what the answer claims. It takes a minute.

## The feed

The feed is Quick reading your email, calendar and messages so you don't have to open each one. It ranks items by how much they matter to you (using your knowledge graph to judge), not by arrival time, and it's designed to empty as you work through it.

::diagram D14

- **Three tabs.** Feed (the ranked stream), Calendar (today or tomorrow on a time grid, with a Quick Suggests panel that can block focus time or start meeting prep) and To-dos (a personal task list, which feed items can turn into).
- **Three importance levels.** Important, Informational and Low priority. Each item has a summary, suggested actions and, where a reply makes sense, a drafted response.
- **A briefing card** at the top, refreshed morning, midday and afternoon: overnight activity, your day, decisions waiting on you and follow-ups due.
- **Auto resolve.** Items you've dealt with elsewhere, meetings that have passed and updates that were superseded drop out on their own, behind a Resolved filter.
- **Search** covers the last seven days of the feed.

Two things worth knowing. **Using the feed costs no agent hours.** The scheduled tasks that put their results there do use them. And it keeps updating while you're signed out, because it runs in the cloud. To tune it, choose which sources feed it and how often it checks, in the feed settings. When something irrelevant surfaces, mark it **Not relevant**; that feedback shapes what you see next.

## Library, Spaces or a folder: where things go

Quick has four places a document can live, and choosing the wrong one is the usual reason an answer misses something.

| Put it... | When | Who can see it | Searchable from web and phone |
|---|---|---|---|
| **Attached to a chat** | You need it for this one conversation | Only you | Only inside that chat |
| **In a granted folder** | It lives on your computer and changes often | Only you | Only if you turn on full file context for that folder |
| **In your Library** | It's something you or Quick made, and you want to find it again | You, plus anyone you share the single item with | Yes |
| **In a Space** | A team will ask questions of the same set of documents | Everyone the Space is shared with | Yes |

**Library** is where everything you've made, opened or saved ends up: documents, decks, sheets, PDFs, images, apps, agents, skills, research, flows and more, with Recently viewed, Shared and Favorites. Sharing an item from Library gives view access to that item only, and **Copy link** works only for people you've already shared it with.

**Spaces** are curated collections for a team or a topic. Four rules decide how they behave:

1. **Attaching a Space keeps the answer inside it.** Quick answers from the Space's files, dashboards, datasets and actions, and tells you when the answer isn't there instead of looking elsewhere. Ask it to look more widely and it does for the rest of that chat. Each new chat starts with nothing attached.
2. **Files and linked resources follow different rules.** A file uploaded to a Space is visible to everyone who can open the Space. A dashboard or dataset linked into it still checks each person's own access, and sharing the Space doesn't grant it.
3. **Owners and viewers.** Owners add content, share and delete; you can make someone a co-owner. Viewers can ask questions, download files and see the starter questions.
4. **Size.** On the check date, up to 10,000 files and 10 GB per Space, up to 500 MB per PDF, Word or PowerPoint file and 50 MB for other types, and at most 20 of each kind of linked resource. A Space can't contain another Space, and uploads count against your index storage.

After an upload, a file shows **Text ready** before **Ready**: you can already ask about its text while images and tables are still being processed.

## Build: a team handbook Space

**Goal:** a new teammate can ask "how do we do X here?" and get an answer from your team's own documents, with citations, and a clear "not in here" when it isn't covered.

1. Go to **Spaces > Create space**. Name it after the question it answers ("Team handbook"), not the team.
2. Write a two-line description of what's in it and what isn't. People read this to decide whether to ask here.
3. Under **Add knowledge**, upload the documents (process docs, onboarding notes, the team's FAQ) and link any knowledge base your team already has for its wiki or shared drive.
4. Wait until every file shows **Ready**, then test it with the prompts below.
5. Share it with your team as **viewers**. Make one other person a **co-owner** so it survives you being on leave.

Test prompts to run with the Space attached:

```text
1. What are the steps for requesting time off, and who approves it?
2. Summarise our on-call process in five bullet points with a citation for each.
3. What is our policy on travel to the moon?
```

The first two should come back cited. The third should tell you the Space doesn't cover it. If it makes something up instead, check the Space really is attached, then check your documents don't accidentally mention it.

## Apps: when a chat isn't the right shape

An App is a small web tool Quick builds from a description: a form, a tracker, a calculator, a dashboard people click. Use one when other people need to do the same thing repeatedly and a conversation would slow them down.

In an organisation account, not everyone can build one. On the check date, building Apps takes one of these access types: Admin Pro, Author Pro, Author, Enterprise or Professional. If **Apps** is missing from your navigation, ask your administrator which one you have.

::diagram D15

The flow is describe, watch it build, try it, refine it by chatting, then publish and share. A few things that make it go better:

- **Describe it like you'd brief a colleague:** what it's for, who uses it, what data it needs. A good first description saves several rounds.
- **Every change is saved as a version.** Use the version picker to look back and restore. Restoring doesn't touch the published app; you publish again for users to see it.
- **The builder changes code on every instruction.** If you want it to look into a problem first, say "investigate but don't change anything yet".
- **Build in phases.** The builder gets less accurate as its conversation grows, so get the core working, publish, then add features.
- **Integrations need your consent.** When the builder adds a connector, a Space, a dashboard visual or AI features, it asks you first and you choose read or write.

Sharing has three levels: **Limited** (people you name), **Account** (anyone in your organisation's AWS Quick account) and **Public** (anyone with the link, no sign-in). Public is only on Free and Plus plans, and public apps can't use connectors, Spaces, embedded visuals or embedded chat. People you share with are **Co-owners** (edit, publish, share) or **Viewers** (use it).

Limits that shape what you build, on the check date: Apps run in four Regions (N. Virginia, Oregon, Ireland and Sydney), up to 8 dashboard visuals per app, 350 KB per stored value, and no way to download the app's source code (you can duplicate it). Apps can't load images or scripts from outside sites or call other websites directly; anything external goes through the platform's own bridge or a connector.

**A starter description** to paste into the Apps prompt:

```text
Build a team request tracker. Anyone on my team can submit a request with a
title, a description, a priority (low, medium, high) and a due date. Everyone
sees a shared table of open requests, sorted by due date, with a filter by
priority. The person who submitted a request can mark it done. Add a button
that writes a two-sentence summary of all open high-priority requests.
Use shared storage so everyone sees the same list.
```

## FAQ

**What's the difference between Fast, Balanced and Smart in AWS Quick?**
They trade speed for depth. Fast answers quickest with no extended thinking, Balanced suits most work, and Smart reasons the most for hard problems. Heavier modes use agent hours faster.

**How do I stop Quick using my files in an answer?**
Set the scope to General knowledge, which uses the model alone, or pick specific resources with Specific data and apps. To keep a chat out of memory too, start it in Incognito before the first message.

**Does the AWS Quick feed use agent hours?**
No. Reading and working through the feed costs nothing. The scheduled tasks whose results appear in it are what use agent hours.

**Can I share a chat with a colleague?**
No, sharing conversations isn't supported. Export it with /export as Markdown or PDF, or share the document or app it produced from your Library.

**What's the difference between a Space and a knowledge base?**
A knowledge base connects to one data source and indexes it. A Space is a curated collection for a team that can hold uploaded files plus linked knowledge bases, dashboards, datasets and actions, and that you attach to a chat to keep answers inside it.

**Can I publish an AWS Quick App publicly?**
On Free and Plus plans, yes, with the Public access level. Public apps can't use connectors, Spaces, embedded visuals or embedded chat, and their AI usage counts against your plan.

## Sources
- [Ask questions, explore data, and get insights with chat](https://docs.aws.amazon.com/quick/latest/userguide/using-quick-chat.html)
- [Using voice mode (Preview)](https://docs.aws.amazon.com/quick/latest/userguide/using-voice-mode.html)
- [AWS Quick chat explanations](https://docs.aws.amazon.com/quick/latest/userguide/chat-explanations.html)
- [Stay on top of your work with your proactive feed](https://docs.aws.amazon.com/quick/latest/userguide/working-with-feed.html)
- [Use Library to find your work](https://docs.aws.amazon.com/quick/latest/userguide/working-with-library.html)
- [Organize, collaborate, and share resources with spaces](https://docs.aws.amazon.com/quick/latest/userguide/working-with-spaces.html)
- [Managing a space](https://docs.aws.amazon.com/quick/latest/userguide/managing-spaces.html)
- [Build web applications with apps](https://docs.aws.amazon.com/quick/latest/userguide/using-amazon-quick-apps.html)
- [Getting started with apps](https://docs.aws.amazon.com/quick/latest/userguide/getting-started-apps.html)
- [Security and sandbox in apps](https://docs.aws.amazon.com/quick/latest/userguide/security-sandbox-apps.html)
- [Limitations of apps](https://docs.aws.amazon.com/quick/latest/userguide/apps-limitations.html)
- [Security, privacy, and architecture of AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html)
