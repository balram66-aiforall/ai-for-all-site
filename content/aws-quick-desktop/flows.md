---
slug: flows
chapter: 5
short: Flows
title: Flows in AWS Quick: Build, Test and Schedule | Balram R.
description: How AWS Quick flows work: steps, logic, validations, publishing and routines, plus an email triage flow you can copy and adapt for your team.
published: 2026-12-06
modified: 2026-12-06
---

# Flows in AWS Quick

A flow is the part of AWS Quick for work that should happen the same way every time. You explain a process in chat, as you'd walk a new colleague through it, and Quick turns it into a set of steps you can run, check, publish and share. This chapter covers when a flow beats a skill or an agent, what a flow is made of, how to test one without surprises, how routines start one for you, and a full email triage build at the end.

You can build and run flows in a browser or in the desktop app; the runs happen in the cloud in both cases. On mobile, or from a browser extension, you can start one and follow its progress. Flows live under **Customize > Flows**.

## Flow, skill or agent?

The question to ask is who decides the steps.

| If... | Use | Because |
|---|---|---|
| You know how the job is done, but the steps change from one time to the next | **Skill** | The agent reads your method and works out the steps as it goes. [Chapter 4](/guides/aws-quick-desktop/skills) covers skills. |
| The steps are fixed and repeat in the same order every time | **Flow** | You set the steps up front, and every run follows them. |
| You want a specialist with its own instructions, sources and memory | **Agent** | An agent is a worker, not a procedure. [Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control) covers agents. |

They aren't rivals. A flow step can hand work to an agent, and that agent can use skills, so one flow can mix steps that never change with steps that need judgment. Good first candidates are reports pulled together from several places on a timetable, requests that arrive and need sorting and routing, and checklists like onboarding or a weekly data tidy-up.

## What a flow is made of

::diagram D28

**Inputs and outputs.** Inputs are what you hand the flow when it starts; outputs are what it gives back. Each flow can have up to 50 of each. Each input gets a name, a short description, a type (plain text, a number, a file, a list, a group, or a true/false value), a choice of whether it must be filled in, and a default that's used when nobody supplies a value. An output has a name, its value, and the place it shows up once the run ends.

**Two kinds of step.**
- An **agent step** is for anything that needs judgment: reading a message, choosing a category, writing a summary. You give it instructions and it decides how to do the work.
- A **deterministic step** is for exact work that should never vary: counting, comparing dates, reshaping a table. Quick writes code for it, and the same code runs every time. These steps can't reach the internet.

A good test: if you'd check the answer with a calculator, make it a deterministic step.

**Logic.** Five kinds of logic decide which steps run and in what order:

| Logic | What it does |
|---|---|
| Condition | Takes a path only when something is true |
| Match | Chooses between several paths using a value |
| Loop | Runs the same steps once for every item in a list |
| While | Keeps repeating steps until a condition stops being true |
| Parallel | Runs several paths side by side |

**What a step can reach.** Steps can call agents, skills, connectors (cloud and local MCP ones included), system tools, Spaces and knowledge bases, data you supply, and other flows. When one flow runs another as a step, it always gets the newest published version of that flow.

## Build one from chat

You build a flow by describing it. Quick turns the description into a flowchart, which you then refine. Two ways in:

- **Customize > Flows > Create**, then describe the process in the chat that opens.
- In any chat, describe the process and ask for a flow.

Either way, read what Quick built before you run it, and keep refining it in the same chat until the steps match what you meant.

Two facts change how you write the description:

- **A test run is a real run.** If a step sends an email or updates a record, the test does it too. Start with steps that only draft or read, and add actions once the rest works.
- **Flows have no memory.** Every run starts from nothing, so anything the flow needs (the rules, the categories, who to tell) has to be in the steps or the inputs. Don't count on it knowing what it did last week.

It helps to write the description as a numbered list, one action per line, saying what each step passes to the next. That's also the easiest version for someone else to check.

## Editing and choosing what each step can use

Change anything by asking in chat. Some settings can also be changed on the flowchart, depending on the step:

| Step | What you can change directly |
|---|---|
| Agent step | Instructions, capabilities and validations |
| Deterministic step | Capabilities only; you can read the code but not edit it |
| Loop | The list it loops over and how many items run at once |
| Condition, Match, While, Parallel | The paths it controls |

Only the owner can edit, and edits stay in your draft until you publish. Every change made in chat has an **Undo**, and the draft keeps a version history you can step back through.

Each step also has its own set of capabilities, which is where most of the safety comes from. A step can have **None**, **All** (with **Let agent choose**, so the agent picks what it needs), or **Specific items** you name. Agent steps always come with a core kit: image generation, transcription, code execution, file handling, the current date and time, and the skills that make documents. Browsing the web, by search or by automating a browser, is only there if you add it to that step.

Give each step the least it needs. A step that only classifies text needs nothing at all; a step that posts to a channel needs that one connector, not every connector you have.

## Validations: checking a step before the next one starts

A validation is a test an agent step's result has to pass before the flow moves on. It's how you stop a vague or malformed answer from flowing into the steps after it. Each validation has three settings:

- **Rules:** what the output must satisfy, for example "the category is Billing, Access or Other" or "the summary is under 60 words".
- **Max retries:** how many more times the step runs if the output fails. One retry is the default.
- **Continue if validations fail:** whether the flow carries on after the last retry still fails, or stops there.

Leave **Continue if validations fail** off for any step whose output drives a decision later. A failed run you can see is better than a wrong route nobody notices.

## Running and watching a flow

::diagram D29

Run a flow from its page (fill in the inputs, then **Run**) or ask for it by name in chat, within the same conversation where you talk to an agent. A flow always runs as whoever started it, with that person's access, so two people running the same flow can get different results if they can see different things.

When a step is waiting on your approval, everything pauses and the run is marked **Needs input** until you answer. If **Smart Approvals** is on, Quick may handle some of those approvals itself, going by your earlier choices. Every run uses agent hours, like any other work in Quick.

You'll find the runs on the flow's **Activity** tab and in Mission Control. A run ends up in one of these states:

| Status | Meaning |
|---|---|
| Running | Still going |
| Needs input | Waiting for your approval |
| Completed | Finished cleanly |
| Failed | Stopped on an error |
| Canceled | Someone stopped it |
| Skipped | Never started, because something it needed wasn't there, such as a connected desktop app |

Two behaviours to know before you rely on a flow:

- **A failed run starts over.** Run it again and it begins at the first step, not where it broke. Open the step that failed and ask Quick to fix it, then run the whole flow again. Keep early steps free of side effects so a rerun doesn't do them twice.
- **Desktop steps need the desktop.** A step that touches local files, drives the browser or uses a local connector needs the desktop app running and connected. When a routine fires while it isn't, that run is skipped.

## Publishing and sharing

A flow has two versions: your **draft** and the **published** one everyone else uses. You must publish before you can share a flow or put it on a routine, and only the owner can publish. Any skill the flow uses has to be published first.

The detail that catches people: **publishing wipes your draft and its version history, and there's no going back to an earlier published version.** Test properly first. Afterwards, **Copy to draft** starts a fresh draft from what's live, and **Delete draft** throws away a draft you've given up on. If your admin requires approval, you'll ask for it before publishing or sharing, and you can have only one request waiting at a time. Approvers see it in Mission Control.

When you share, each person gets a role. A **Viewer** can install it and run it. An **Owner** can do that and also change, publish and share it. Shared flows also turn up for others under **Browse all** and in **Discover**, and a flow can be packaged with other pieces in a plugin so people install them together.

A flow's page has four tabs: **Overview** (the steps and details), **Activity** (runs), **Routines** (what starts it) and **Capabilities** (what it uses). Its menu also offers **Duplicate**, **Export** for the definition, **Copy link**, favourites, uninstall and delete.

## Starting flows automatically

::diagram D30

A routine can start a published flow in the three ways [Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control) describes for agents:

- **On a schedule,** at set times. The schedule runs the published version, so a fix only counts once it is published.
- **When an email arrives** at the routine's own address. Parts of the email can fill the flow's inputs: the sender (`@From`), the subject (`@Subject`), the recipient address (`@To`), the body text (`@Body`) and the attached files (`@Attachments`).
- **When something happens in Quick.** Two events are supported on the check date: a file landing in a Space (filterable by name, type or size), and a flow run finishing (filterable by whether it ran by hand, from a routine, or either). Event routines only ever run published flows.

That last event is how you chain flows. A routine that watches for one flow finishing can start the next, and it can pass along the first flow's name (`@FlowName`), whether it ran on a trigger or by hand (`@RunType`), and its output as a PDF (`@OutputPDF`).

## Build: an email triage flow

**Goal:** requests sent to one address are summarised, sorted into Billing, Access or Other, and routed, without anyone reading the inbox first. Nothing is sent to the customer; replies are drafted for a person to check.

**What it uses:** an inbound email routine, a deterministic step, an agent step with a validation, a Match, and one connector to your team's messaging app.

**1. Ask for the flow in chat.** Adjust the categories and the channel, then paste this:

```text
Build a flow called "Request triage".

Inputs: sender (text), subject (text), body (text),
attachments (file, optional).

Steps:
1. Deterministic step: tidy the email. Keep the sender's domain, the
   subject, the first 4,000 characters of the body and the names of any
   attachments.
2. Agent step: read the tidied email and return three fields:
   category (exactly one of Billing, Access, Other),
   urgency (High or Normal), and a summary of 60 words or fewer.
   Don't guess; if unsure, use Other. Give this step no capabilities.
   Validation: category is Billing, Access or Other, and the summary is 60
   words or fewer. Max retries 1. Don't continue if it still fails.
3. Match on category:
   - Billing: agent step drafts a reply for a person to review. Give it no
     messaging connector, so it can draft but can't send.
   - Access: post the summary and sender to our access requests channel.
     Allow only the messaging connector.
   - Other: no action.
4. Output: a triage note with category, urgency, summary and what was done.
```

**2. Test it with three emails** you write yourself: a clear billing question, an access request with a file attached, and something vague that should land in Other. Check the vague one really does go to Other rather than being forced into a category.

**3. Publish it,** then open **Routines**, choose **Create** and describe the routine:

| Setting | Value |
|---|---|
| Type | Inbound email |
| What runs | Request triage (published) |
| Inputs | sender from `@From`, subject from `@Subject`, body from `@Body`, attachments from `@Attachments` |
| Who may send | Only you while you test; then your company's email domain |
| Results | Your feed |

The routine gets its own address in the form `alias@region.mail.quick.aws.com`. Forward a few old requests to it and compare the triage notes with what you'd have done. When you trust it, forward the team's request mailbox to it.

To grow it later, add a second flow that starts each time this one finishes and files the run's output, using `@OutputPDF`. That's chaining, from the section above. Flows don't remember earlier runs, so a weekly roundup needs its own scheduled flow that reads from wherever the notes end up.

## Limits and admin controls

On the check date the limit is 100 flows owned per person and 10,000 flows per account.

Admins control flows through custom permissions. **Flows** is the parent setting: restrict it and people can't create, share or run flows at all. Under it sit two sharing settings, **Share flows with all** and **Share flows with individuals**, and two more for approvals: which users can approve requests to share a flow, and whether a creator may skip approval. Admins can also share a flow for someone, move its ownership to another person, and unlist it. [Chapter 8](/guides/aws-quick-desktop/rolling-it-out-at-work) covers custom permissions and approvals in general.

For automation, there's an API for published flows (create, update, describe, list, search, delete, and read or update permissions). `DescribeFlow` returns a flow's definition, which is the easiest way to see the format.

## Mistakes to avoid

- **Publishing to test.** There's no rollback. Test the draft until you're bored, then publish.
- **Leaning on memory.** A flow forgets everything between runs. Put the rules in the steps.
- **Giving every step All.** It's quicker to set up and much harder to reason about. Name the capabilities each step needs.
- **Side effects early in the flow.** A failed run restarts from step one, so anything it sent before failing gets sent again.
- **A local step on an overnight routine.** It's skipped whenever the desktop app isn't open and connected.
- **Forgetting to publish a skill** the flow depends on. The flow can't be published until every skill it uses is.

## FAQ

**Do AWS Quick flows remember earlier runs?**
No. Flow runs don't use memory, so each one starts fresh. Put the rules, categories and anything else it needs into the steps or the inputs.

**Do flows run when my computer is off?**
Yes, flows run in the cloud. The exception is a step that needs your computer (local files, the browser or a local connector); if the desktop app isn't open and connected, a routine's run is skipped.

**Should I build a flow or a skill?**
A flow when the steps are the same every time; a skill when you know the method but the steps vary. A flow step can use an agent with skills, so you can combine them.

**Can one flow run another?**
Yes, as a step, and it always runs the latest published version of the other flow. A routine that watches for a flow finishing can also start the next one.

**Why does my flow run say Skipped?**
Something it needed wasn't available when it was due to start, most often a connected desktop app for a step that uses local files, the browser or a local connector.

**Can I roll back a published flow?**
No. Publishing clears your draft and its history, and earlier published versions can't be restored. Use Copy to draft to start changes from the live version.

## Sources
- [Flows](https://docs.aws.amazon.com/quick/latest/userguide/working-with-flows.html)
- [Routines](https://docs.aws.amazon.com/quick/latest/userguide/working-with-routines.html)
- [Mission Control](https://docs.aws.amazon.com/quick/latest/userguide/mission-control.html)
- [Custom permissions](https://docs.aws.amazon.com/quick/latest/userguide/custom-permissions.html)
- [Using chat (running a flow from chat)](https://docs.aws.amazon.com/quick/latest/userguide/using-quick-chat.html)
- [Teach agents with skills](https://docs.aws.amazon.com/quick/latest/userguide/working-with-skills.html)
