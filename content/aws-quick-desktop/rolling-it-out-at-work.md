---
slug: rolling-it-out-at-work
chapter: 7
short: Rolling it out at work
title: Rolling Out AWS Quick Desktop at Work | Balram R.
description: Turn on AWS Quick desktop for your organisation in stages: sign-in options, MDM deployment, update policies, custom permissions and approvals.
published: 2026-12-02
modified: 2026-12-02
---

# Rolling out AWS Quick on desktop at work

This chapter is for the people who switch AWS Quick on for everyone else: Quick administrators, IT and device management teams, and the security reviewers who sign it off. It follows the order a rollout actually happens in, from the one switch that turns the desktop app on, through sign-in and deployment, to the controls that decide what people can do once they're in. Everything here applies to Enterprise edition accounts, which is what AWS's admin pages for the desktop app cover.

## Before you start

On the check date you need:

- an AWS Quick subscription whose home Region supports Quick's agentic features (AWS lists them in an "Agentic Features" column on its endpoints page)
- administrator access to the Quick account
- desktop app version 1.1.4053 or newer on every device
- on restricted networks, outbound access to the Quick domains and your identity provider (the [security page](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html) lists them)

## The order that avoids surprises

::diagram D22

**The single most important fact for a rollout: adding the desktop connector switches the desktop app on for every user in the account at once.** To go in stages, do it in this order:

1. **Restrict first.** Make a custom permissions profile in which the **Quick desktop** capability is restricted, and assign it to everyone who shouldn't have the app yet.
2. **Add the connector.** In the console: profile icon > **Manage account** > **Inbound connectors** > **Quick Desktop** tab > **Add desktop connector**. The new card should read Quick Desktop, with its status showing Enabled.
3. **Pilot.** Your pilot group can now install and sign in. Everyone else is still blocked by the profile.
4. **Widen.** Update the profile to let more people in, group by group.

Restricting it after the connector exists also works, but by then anyone could already have signed in.

## Choosing how people sign in

When you add the desktop connector you choose between two sign-in setups.

::diagram D23

The default, which reuses **Quick's existing sign-in method**, is the right choice for most organisations. Anyone able to use Quick in a browser can use the desktop app the same way, with no extra app registration in your identity provider. It works for accounts on IAM Identity Center, on IAM federation, or with users managed inside Quick, and it already goes through Okta, Entra ID or whatever your web sign-in uses.

**Configure Identity Provider** is the advanced option, for when your identity team needs to manage desktop sign-in as its own application. You register a public OpenID Connect client in your identity provider and enter its client ID and endpoints. AWS has step-by-step pages for Microsoft Entra ID, Google Workspace, Okta and Ping Identity. The rules that cause most failures:

- The redirect URI must be exactly `http://localhost:18080`, set up as a public or native client.
- Each person's email in the identity provider must match their email in Quick exactly, including case, and mustn't be marked unverified.
- ID tokens must be signed with an asymmetric algorithm (RS256 and the other RSA or ECDSA options). HMAC-signed tokens (HS256 and friends) are rejected.
- The identity provider must issue refresh tokens (usually the `offline_access` scope), or sessions end early.

**How long sessions last.** Each desktop sign-in is good for a maximum of 30 days, however active the person is, with access renewed every hour in the background. With a dedicated identity provider configuration, the session ends at 30 days or at your identity provider's own session limit, whichever comes first.

**If you set up the older desktop extension**, it keeps working, and AWS has announced no end date. To move to the connector: get every device onto 1.1.4053 or newer, add the connector, and only then delete the extension. Delete it early and anyone still on an old version loses access.

## Deploying to managed devices

For a managed fleet, use the **per-machine** installers rather than the one people download themselves. Device management tools install as the system account with nobody signed in, which per-user installers can't handle.

- **Mac:** a signed, notarised `.pkg` that installs the app into `/Applications`.
- **Windows:** a per-machine `.exe` that puts one copy in `Program Files` for every user.

AWS documents the Microsoft Intune steps in detail, and the same packages work in Jamf, Kandji and Workspace ONE. Two Intune gotchas from that page: on the Mac, keep only the main app bundle (`com.aws.QuickWork.mac`) in the detection list and delete the four helper bundles Intune adds, or you may see install failure `0x87D13BA2` even though the app installed; on Windows, the Win32 app type it uses needs Pro, Enterprise or Education, not Home. Each release publishes a manifest with the version number and a SHA-512 checksum, so you can verify what you deploy.

**Two policies** go out through any device management tool, as a configuration profile on macOS (preference domain `com.aws.QuickWork.mac`) or registry values on Windows (`HKLM\SOFTWARE\Policies\Amazon\Quick`). The app reads them when it starts.

| Policy | Values | What it does |
|---|---|---|
| `DisableSocialLogin` | On or off | Removes personal sign-in options and the free sign-up link, and blocks them on the server too, so only your company sign-in works |
| `DisableAutoUpdates` | `patch`, `minor` or `major` | The smallest kind of update to block. `patch` blocks all of them; `major` blocks only major versions |

My recommendation matches AWS's: **don't block patch updates**, because that's how security fixes arrive. Set `DisableAutoUpdates` to `minor` or `major` if you need to test larger releases first. And if you block updates, you're now responsible for getting new versions out; AWS can still tell users a required update exists, and restrict the app remotely if there's a critical problem.

## Networks, proxies and inspection

- **Proxy.** The app follows the system proxy on Windows and the PAC file on macOS for its own connections. If it can't load or evaluate the PAC file, it goes direct. If every byte must pass through your proxy, enforce that with firewall rules, not just proxy settings.
- **What bypasses your proxy entirely.** Local MCP servers and coding agents follow their own network settings. Web search, page fetches, file downloads, the remote managed browser and every cloud connector call start in AWS's cloud, not on the device.
- **TLS inspection.** The app doesn't pin certificates. Add your inspection certificate authority to the operating system's trust store, or exempt the Quick domains.
- **Sign-in on locked-down machines.** Endpoint security that blocks local listeners will break sign-in, because the app briefly listens on port 18080 while it completes. Allow it.

## Deciding what people can use

Custom permissions are where you shape the desktop app for your organisation. They can only take capabilities away from what a role already allows, never add more. On the check date, the **Quick desktop** capability has child settings you can restrict one by one:

| Restrict | Effect |
|---|---|
| Automate browser actions | No browser automation from the desktop app |
| Execute code locally | No code sandbox on the device |
| Use coding agents (ACP) | No Kiro, Claude Code or other coding agents |
| Create and access knowledge memory | No knowledge memory on desktop |
| Build and manage engrams | No writing-style profiles |
| Generate images with AI | No image generation on desktop |
| Manage agents, Manage tasks | No agent or task management on desktop |
| Receive chat notifications | No chat notifications on desktop |

A few more that matter for desktop users sit elsewhere in the same list: **Use internet to enhance results** (web search, including fetching pages), **Voice mode**, the **Skills** settings (including sharing with individuals, sharing with everyone, and requiring approval before a skill is shared), **Spaces** creation and sharing, and **Schedule triggers**. Remote managed browser automation is restricted through its own setting in the AI group.

How the rules combine:

- **Restricting a parent restricts all its children.** The reverse isn't true: restricting every child still leaves the parent on. To shut something off completely, restrict the parent.
- **The most specific assignment wins.** A user-level or group-level profile overrides the account-level one.
- **Deny by Default** blocks new AI capabilities on the day they launch, until you allow them. For a cautious rollout, it means new features don't surprise you.

**Limit profiles** cap usage per person: agent hours per month, index storage, or both. Assign them to users, identity provider groups, roles, or the whole account as a default, and the most specific one applies. On some plans, people can only exceed their monthly allowance once a limit profile allows it ([pricing](https://aws.amazon.com/quick/pricing/) has the details).

## Approvals, the default agent and guardrails

**Approval workflows** make certain sharing wait for a reviewer. They're off until you create a policy, under **Manage account > Approval Policies**, and on the check date they cover sharing of knowledge bases, Spaces and custom chat agents. You choose the approver groups and which user groups must ask. Adding someone or raising their access needs approval; lowering or removing access doesn't. Two things to know:

- When someone submits a request, the approver group gets viewer access to the asset so it can review it, and **that access isn't removed automatically** afterwards. The asset owner has to take it away.
- A custom agent can be shared as a **package** with its knowledge bases, connectors and Spaces, approved or denied as one.

**The default agent.** Every account has a built-in chat agent, which people see as Quick and the admin console lists as My Assistant. It powers default chat for everyone. Admins can make people owners of it, and they can then set its persona and upload reference documents (house style, response templates) that apply to every user. Because it serves everyone, it isn't linked to any knowledge source, Space or action, and that can't be changed. There's also an account-wide switch for whether links in chat answers are clickable.

**Guardrails** let you block words and phrases in chat, on top of AWS's built-in safeguards.

## The security model in one idea

AWS's own framing of AI and agent risk is worth adopting for your review: harm from malicious content needs **two conditions at once**. The assistant has to read something from outside your trust boundary, and it has to be able to take an action that matters.

::diagram D24

Narrow either side and the risk shrinks. In practice:

- **Shrink what it reads** that you don't control: web search, research providers, external connectors and remote MCP servers. Content your own people upload is inside your boundary; the open web isn't.
- **Shrink what it can do** unattended: keep write tools on **Ask each time** (the default for desktop system tools), limit coding agents, and review who can create scheduled agents.
- **Treat automated workflows separately.** A workflow that runs on a schedule with a service-level credential isn't limited by any one person's permissions and nobody is watching it run. Judge each such action by what that credential can reach, and add a human review step where it matters.

## Monitoring and audit

- **AWS CloudTrail** records Quick API calls, and connector actions too once you turn on data events.
- **Chat log delivery** sends chat conversations, including Incognito ones, to storage you choose in your own AWS account. You set how long they're kept.
- **Customer managed keys** (AWS KMS) can encrypt the resource types AWS lists, and **data loss prevention** can block or warn about files by sensitivity label.
- **Diagnostics.** Users can export logs from Settings > Advanced, or from the sign-in screen when they can't get in. Ask for them first in any support ticket.

To remove one person's access, remove or delete the user. To take the desktop app away from a whole group, or from everybody, use a profile that blocks the Quick desktop capability.

## Letting Kiro use the Quick sign-in

If your Quick account signs in through IAM Identity Center and your developers use Kiro, you can let Kiro inside the desktop app run on the user's Quick sign-in, so they never sign in to Kiro separately. It's a one-off setup with the AWS CLI, using trusted identity propagation. The requirements on the check date:

- a Kiro profile in Europe (Frankfurt) or US East (N. Virginia), using **the very same** IAM Identity Center instance that Quick uses
- one Kiro profile per user, no more and no fewer
- the desktop connector (not the older extension), desktop app 1.1.4053 or newer, Kiro CLI 3.0.0 or newer

The steps, in outline: find the application ARN of each Kiro profile in IAM Identity Center; if the Quick account is older than December 2024, turn on token exchange; turn on identity propagation for the Kiro service, naming each Kiro ARN explicitly (never a wildcard or the instance ARN); if Identity Center uses a customer managed KMS key, allow Quick's service to decrypt with it; then verify and ask a user to start a chat with Kiro. If Kiro still asks them to sign in, one of those prerequisites is missing. It doesn't work when Kiro runs through WSL or SSH, for custom coding agents, or for Kiro accounts that use Builder ID, Google or GitHub. The [Kiro sign-in setup page](https://docs.aws.amazon.com/quick/latest/userguide/desktop-kiro-sign-in.html) has the exact commands.

## A pilot plan

Here's how I'd structure the first month, if I were running it:

| Week | Do | Decide by the end |
|---|---|---|
| 1 | Restrict the Quick desktop capability for everyone but 10 to 20 pilot users. Add the connector. Deploy with `DisableAutoUpdates` set to `minor`. | Sign-in and network work on your real machines and VPN |
| 2 | Pilot users connect email, calendar and messaging, grant one folder each, and build one skill and one agent ([Chapter 3](/guides/aws-quick-desktop/agents-routines-mission-control), [Chapter 4](/guides/aws-quick-desktop/skills)). | Which desktop capabilities you'll restrict for the wider rollout |
| 3 | Review chat log delivery, CloudTrail events and agent-hour use per person. Set a default limit profile. | Your limit profile and approval policies |
| 4 | Widen by group. Publish two or three shared skills and one team Space as starting points. | Your support path and who owns the default agent |

## FAQ

**How do I turn on AWS Quick desktop for my organisation?**
An administrator adds the desktop connector once, under Manage account, Inbound connectors, on the Quick Desktop tab. It turns the app on for every user at once, so if you want stages, use custom permissions to restrict the Quick desktop capability before you add it.

**Do I need to register an app in Okta or Entra ID?**
Not by default. The default sign-in option reuses whatever your users already use for Quick on the web. You only register an OpenID Connect app if you choose the advanced Configure Identity Provider option.

**Can I stop people using personal accounts in the app?**
Yes. Deploy the DisableSocialLogin policy through your device management tool. It hides and blocks personal sign-in and the free sign-up link, leaving only your company sign-in.

**Can I control when the app updates?**
Yes, with the DisableAutoUpdates policy, set to patch, minor or major. AWS strongly recommends allowing patch updates, because they carry security fixes, so set it to minor or major.

**Does traffic from the desktop app go through our proxy?**
The app's own connections follow the system proxy or PAC file. Web search, page fetches, downloads, the remote browser and cloud connector calls run in AWS's cloud and never pass through it, and local MCP servers and coding agents follow their own settings.

**Can I see Incognito chats as an administrator?**
If you set up chat log delivery, yes. Incognito chats are delivered to your log destination like any other chat.

## Sources
- [Administering AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-administration.html)
- [Setting up AWS Quick on desktop for enterprise deployments](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-setup.html)
- [Using a dedicated identity provider configuration (advanced)](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-advanced-idp.html)
- [Managed deployment configuration](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-managed-deployment.html)
- [Deploying AWS Quick on desktop to a managed fleet with MDM](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-mdm.html)
- [Troubleshooting enterprise sign-in](https://docs.aws.amazon.com/quick/latest/userguide/desktop-enterprise-setup-troubleshooting.html)
- [Setting up Kiro to use AWS Quick sign-in](https://docs.aws.amazon.com/quick/latest/userguide/desktop-kiro-sign-in.html)
- [Security, privacy, and architecture of AWS Quick on desktop](https://docs.aws.amazon.com/quick/latest/userguide/desktop-security.html)
- [AI and agent security in AWS Quick](https://docs.aws.amazon.com/quick/latest/userguide/sec-agentic-security.html)
- [Custom permissions](https://docs.aws.amazon.com/quick/latest/userguide/custom-permissions.html)
- [Limit profiles](https://docs.aws.amazon.com/quick/latest/userguide/limit-profiles.html)
- [Approval workflows](https://docs.aws.amazon.com/quick/latest/userguide/approval-workflows.html)
- [Chat agent customization](https://docs.aws.amazon.com/quick/latest/userguide/manage-agent.html)
