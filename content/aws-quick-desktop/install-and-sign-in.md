---
slug: install-and-sign-in
chapter: 1
short: Install and sign in
title: Install and Sign In to AWS Quick Desktop | Balram R.
description: System requirements, installing AWS Quick on macOS and Windows, the three ways to sign in, first-run setup and the folder switches to set on day one.
published: 2026-12-02
modified: 2026-12-02
---

# Installing AWS Quick on desktop and signing in

Getting AWS Quick onto your computer takes about ten minutes. Getting it set up well takes a few more decisions: which sign-in you use, which connections you accept on the first screen, and which folder you hand over. This chapter walks through all of it in order, plus the two warning screens your operating system will probably show you.

## Before you install

Check your machine against the documented minimums on the check date:

| Requirement | Mac | Windows |
|---|---|---|
| Operating system | macOS 12 (Monterey) or newer | 64-bit Windows 10 or newer |
| Processor | Apple Silicon (M1 or newer) | x86_64 |
| Memory | 8 GB | 8 GB |
| Disk | 2 GB to install; 10 GB or more if you'll index folders or use the knowledge graph | Same |
| Network | Needed for sign-in, the AI models and every connected service | Same |

Two things that aren't on the list: Intel Macs and Linux. Quick does nothing useful offline either, because the AI work happens in the cloud, not on your machine.

Then work out which kind of account you have, because it decides how you sign in:

- **A personal account (Free, Plus or Max).** You created it yourself at aws.com/quick with an email or a social login. No AWS account was involved. New accounts start with a free month of Plus; see the [pricing page](https://aws.amazon.com/quick/pricing/) for what each plan includes today.
- **An organisation account.** Your company set Quick up through the AWS Management Console, and you sign in the way you sign in to other work tools. If that's you and your company is on Enterprise edition, **an administrator has to switch on desktop access before the app will let you in.** If the app refuses you after a good sign-in, that's the first thing to ask about. [Chapter 8](/guides/aws-quick-desktop/rolling-it-out-at-work) covers the admin side.

## Install on Mac or Windows

Download the installer from the [getting started page](https://docs.aws.amazon.com/quick/latest/userguide/getting-started-desktop.html). Don't be thrown by the file name: it's still `Amazon-Quick.dmg` or `Amazon-Quick.exe`, from before the product was renamed.

**On a Mac:**

1. Open the `.dmg`.
2. Drag the app into Applications.
3. Start it from Applications or Launchpad.

The first time, macOS may say the app came from the internet or from a developer it can't identify. Choose **Open**. If macOS refuses outright, go to **System Settings > Privacy & Security**, scroll down to the Security section and choose **Open Anyway**.

**On Windows:**

1. Run the `.exe` and follow the installer.
2. Start Quick from the Start menu or the desktop shortcut.

The first time, SmartScreen may stop it with a blue warning. Choose **More info**, then **Run anyway**.

Both warnings are normal for a newly downloaded app. A managed work laptop is different: if the app is missing from your company's software portal or the install is blocked, don't work around it. Ask IT, because your company may roll it out with its own settings.

## Sign in: three routes

The sign-in screen offers every route at once, so it helps to know which one is yours before you click.

::diagram D10

- **Personal account.** Choose **Continue with** and pick how you signed up: email, Amazon, Apple, Google or GitHub. Finish the provider's sign-in and any multi-factor prompt, and the Home screen opens.
- **Organisation account name.** Type your AWS Quick account name and choose **Sign In**. Your browser opens Quick on the web; sign in there as you normally would (if you're already signed in on the web, there's nothing to type), and the browser hands you back to the app. Your invitation email has the account name, and so does your administrator.
- **Single sign-on.** If your company connects the app straight to its own identity provider, pick **Continue with single sign-on (SSO)**. You can pick your AWS Region or leave it on **Dynamic** so the app finds it. Then sign in on your company's usual login page.

Not sure which? Ask your administrator rather than trying all three.

Once you're in, the app keeps you signed in for as long as 30 days. A few details about how that works, worth knowing if your security team asks:

- The app never stores your username or password and never receives AWS credentials. It keeps sign-in tokens in the operating system's own vault (Keychain on a Mac, Credential Manager on Windows) and renews them quietly in the background.
- While you sign in, the app briefly listens on `http://localhost:18080` to catch the browser's reply, and stops as soon as sign-in finishes. If endpoint security software blocks local listeners, sign-in can't finish until that port is allowed.
- On a corporate network or VPN that inspects encrypted traffic, sign-in can fail until IT allows the Quick domains or exempts them from inspection.

## The first-run screen

After your first sign-in, Quick offers three kinds of connection, each with **Connect** and **Dismiss**:

| Category | What it gives Quick | Why it matters |
|---|---|---|
| Email | Your mail and calendar | Meeting prep, action items, the Calendar tab in your feed |
| Messaging | Threads, direct messages and channels | Catch-ups on what you missed |
| Local files | A folder on your computer | Answers from your own documents |

My advice: connect your email and calendar, connect the one messaging app you live in, and **pause on Local files** until you've read the next section. Anything you dismiss is a click away later under **Customize > Connectors**. If you want to talk to Quick, allow microphone access when your operating system asks; voice mode and dictation need it.

## Your first folder: the three switches

Granting a folder is the decision people get wrong most often, because "give it access" and "upload it" sound like the same thing. They aren't. Each folder you add under **Customize > Knowledge** has three separate switches.

::diagram D11

1. **Agent access.** Quick can open and read the folder's files on this computer. Nothing is uploaded. Turn it off and the folder leaves your list (Quick asks first).
2. **Allow full file context** (the full label adds "for enhanced searching"). The folder's files are uploaded and kept in a space in your account, which makes them searchable from the web and your phone as well. Turning it off later doesn't delete that space.
3. **Index and extract into knowledge graph.** The files are uploaded and indexed, and Quick pulls out people, projects and decisions into your knowledge graph. This extraction uses part of your monthly allowance.

For a first folder I'd pick one project folder, turn on Agent access only, and ask a few questions about it. Turn on the other two only when you want those files reachable away from this machine, or you want Quick to learn the relationships in them. [Chapter 7](/guides/aws-quick-desktop/memory-knowledge-graph-privacy) goes deeper on the knowledge graph and how to keep its usage in check.

Two details that surprise people:

- **Quick can always reach your system's temporary folders** (`/tmp` and friends on a Mac, `C:\TEMP` and similar on Windows), whatever you grant.
- **Indexing isn't instant.** Quick can read a new folder straight away, but the background scan for changes runs every 30 minutes. Use **Sync now** in the folder's details if you need it to pick up a change at once.

## Settings to change on day one

Open **Settings** from the account menu (bottom left of the window). Most defaults are fine; these five are worth a minute:

- **Timezone** (Appearance and language). Schedules, timestamps and calendar availability all use it. A wrong timezone is the quiet cause of a meeting-prep routine that lands after the meeting.
- **Instructions** (Chat). A few lines Quick sends with every message, across every agent: your language, how long answers should be, formats you like. Keep it short; it applies everywhere.
- **Browser** (General). Pick the browser Quick uses for web tasks. **Use my existing browser** connects Quick to the browser you already have open, with your logins and extensions. It works by turning on remote debugging, which lets other programs on your computer reach your open pages too, so switch it off when you're not using it. Leave it off and Quick opens a separate browser with a copy of your profile instead.
- **Desktop notifications** and **Updates** (General). Notifications appear from your operating system while Quick is in the background; automatic updates download quietly and install when you restart.
- **Maximum parallel tasks** (General). A slider from 1 to 20 for how many background jobs can run side by side. If your laptop gets slow, lower it.

If your account is managed by your organisation, the Account tab also shows your agent-hour session usage and the Region where your data is kept.

## A first conversation to check it all works

Paste this into a new chat once you've connected a calendar and granted a folder. It touches each part of the setup, so whatever fails tells you what to fix:

```text
Three quick checks, please:
1. List my meetings for today with the time and who organised each.
2. Name the newest file in the folder I just added and summarise it in three lines.
3. Tell me which connectors and folders you can use right now.
Cite where each answer came from.
```

If the first part fails, the calendar connection is the problem. If the second fails, the folder isn't granted or Agent access is off. The third shows what Quick believes it can reach, a handy check for any new setup.

## What the app keeps on your computer

Your chats, memory and anything agents make live in your AWS Quick account, not on the laptop. The app holds on to just enough to do its local work, in two places.

::diagram D12

The part most people don't expect: **the app doesn't encrypt its own folder** (`~/.quickwork/` on a Mac, `%USERPROFILE%\.quickwork\` on Windows), and any program running as you can read it. That's fine on a laptop with full-disk encryption switched on (FileVault or BitLocker), which you want anyway. Also, **signing out or uninstalling doesn't wipe everything local**, so on a shared or handed-down machine, delete that folder too.

## If something goes wrong

The common first-day problems, briefly; [Chapter 9](/guides/aws-quick-desktop/troubleshooting-and-limits) has the full list.

- **The app won't open.** Restart, check the requirements and your free disk space. The last resort is deleting the `.quickwork` folder and reinstalling, which removes all local settings, folder grants and local connectors.
- **Sign-in works in the browser but never comes back to the app.** Check for a blocked port 18080, or a VPN that inspects traffic.
- **A work account can't get in after a good sign-in.** On Enterprise edition, desktop access is an admin switch. Ask your administrator.
- **A connection on the first-run screen fails.** Skip it, finish setup, then reconnect from **Customize > Connectors**.

## FAQ

**What are the system requirements for AWS Quick on desktop?**
On the check date: an Apple Silicon Mac on macOS 12 or newer, or 64-bit Windows 10 or newer, with 8 GB of memory, 2 GB of disk for the install (10 GB or more if you index folders) and an internet connection.

**Why does the installer say Amazon Quick?**
The product was called Amazon Quick until November 2026, when it was [renamed AWS Quick](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/). The installer file names still use the old name. It's the same app.

**How long do I stay signed in?**
Up to 30 days. The app renews its tokens in the background, so you'll only see the sign-in screen again when they expire or are revoked.

**Does Quick upload a folder when I grant access?**
No. Agent access only lets Quick read the files on your computer. Files are uploaded only if you turn on full file context for searching, or knowledge graph extraction, for that folder.

**Can I use AWS Quick on desktop with a personal account?**
Yes. Create one at aws.com/quick with an email or a social login, then choose Continue with on the app's sign-in screen. The Free plan included the desktop app on the check date.

**Why can't I sign in with my work account?**
Most often because desktop access hasn't been switched on for your organisation yet, or because a VPN or endpoint security tool is blocking part of the sign-in. Your administrator can check both.

## Sources
- [What is AWS Quick on desktop?](https://docs.aws.amazon.com/quick/latest/userguide/what-is-desktop.html)
- [Getting started with the AWS Quick desktop application](https://docs.aws.amazon.com/quick/latest/userguide/getting-started-desktop.html)
- [Setting up and signing in to AWS Quick](https://docs.aws.amazon.com/quick/latest/userguide/setting-up.html)
- [Knowledge (local folder access and indexing)](https://docs.aws.amazon.com/quick/latest/userguide/knowledge.html)
- [Settings](https://docs.aws.amazon.com/quick/latest/userguide/settings.html)
- [Security, privacy, and architecture of AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html)
- [Troubleshooting](https://docs.aws.amazon.com/quick/latest/userguide/desktop-troubleshooting.html)
- [AWS Quick pricing](https://aws.amazon.com/quick/pricing/)
- [Amazon Quick is now AWS Quick](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/)
