# Social autopilot

Every day it sends the next video to Telegram. Someone taps **Approve**, and it goes to every connected account at the best hour. Nothing is posted without that tap.

```
content/<client>/queue.json ─► autopilot ─► Telegram: Approve / Edit caption / Another day / Do not use
                                   │
                                   ├─► Postiz or Buffer ─► Instagram, Facebook, LinkedIn, X
                                   ├─► copy-and-paste message for YouTube and Pinterest (until those apps are approved)
                                   └─► website gallery, once a Reel or video is live
```

| Folder | What is in it |
|---|---|
| `clients/` | one file per brand: posting hours, networks, wording rules |
| `content/<client>/queue.json` | the posts, with captions. `cards/` holds the text of each new Reel and poster |
| `studio/` | turns a card into a finished Reel (1080x1920) or poster (1080x1350): `node studio/make.mjs card.json out/` |
| `src/` | the robot. No packages to install, Node 22.13 or newer |

The queue and topic plan are not in this public repository; copy them in from the project folder before importing.

`npm test` runs the tests against stand-in Telegram and Postiz servers. `npm run check` checks every caption against the wording rules.

## What it does by itself
- From 10:00 IST it asks about posts up to two days ahead, and reminds once if nobody answers.
- It checks wording when a post arrives, after a caption is edited, and again before posting.
- Posts that wait for a paper (doctor's consent, lab report, permission) stay on **hold**. `/holds` lists them, `/release <name>` frees one.
- Every 10th post is a repeat of the best one that is at least 45 days old.
- It confirms each post really went live, sends the links, and warns when fewer than 5 posts are left.
- Monday 09:10: a short report of the week.

## One posting folder
Only files in the client's posting folder can go out. It has one subfolder per kind of post:

```
ready-to-post/  poster/  doctor/  animated/  farm/  long/
```

- `src/import.mjs` makes the robot match the folder: new files are sent, changed files replaced, and posts whose file was taken out leave the line. Run it after every change. It lists files that have no caption in `queue.json` yet.
- The subfolder name is the post's kind. `week` in the client file says which kind goes out on which day. If none of that kind is ready, the next video in line is used.
- `"voiced_only": true` refuses any video that is not marked `"voice": true` in `queue.json`. Mark it only after listening or measuring.
- Files can be up to 48 MB, Telegram's limit for bots.

## Install on the server (once)
Have about 3 GB of free memory: everything except Postiz measured 0.9 GB, and Postiz itself asks for 2 GB. Check first, because other projects run on the same server.

1. **DNS:** point `social.<domain>` at the server.
2. **Docker Manager:** new project `social`, paste the text of `deploy/social/compose.yml` (not a GitHub link: Hostinger would then pick the website's own compose file), fill in the names from `deploy/social/.env.example`. Use long random values for the passwords and `STUDIO_TOKEN`, and at least 8 characters for `PAIR_CODE`.
3. **Postiz:** open `https://social.<domain>`, make the first account, then set `SIGNUP_CLOSED=true` and redeploy.
4. **Telegram:** in Telegram open @BotFather, send `/newbot`, and put the token in `TELEGRAM_BOT_TOKEN`.
5. **Postiz key:** Postiz > Settings > Developers > Public API. Put it in `POSTIZ_API_KEY` and redeploy.
6. **Pair:** send the bot `/pair naikurana <PAIR_CODE>`.
   - **Use a group instead of a private chat:** add the bot to the Telegram group (or to one topic in it) and send `/usehere naikurana` there. Posts, approvals and updates then come to the group.
   - Everyone in the group sees them, but only approvers can use the buttons. To add an approver, reply to one of their messages with `/approver`. `/leavegroup` goes back to private chats.
   - To change a caption in a group, tap Edit caption and reply to the bot's message.
7. **Send the content:** `AUTOPILOT_URL=https://social.<domain>/autopilot STUDIO_TOKEN=... node src/import.mjs naikurana <posting folder>` (see below)
8. **Website gallery (optional):** make a random token, put it in `SITE_TOKEN_NAIKURANA`, and its SHA-256 in Admin > Settings > Videos > `push_token_hash`.

## Connect the networks
| Network | What is needed | Automatic from day one? |
|---|---|---|
| Facebook, Instagram | One Meta developer app. Instagram must be a professional account linked to the Facebook page | Yes, for pages managed by people who have a role on the app |
| LinkedIn | One LinkedIn developer app | Yes, personal profile |
| X | X developer account with credit; each post is billed, and a link makes it about 13 times dearer | Yes |
| YouTube | Google Cloud app. Until Google audits it, uploads are locked as private | No: the robot sends the file and caption to paste |
| Pinterest | Pinterest app. Trial pins are visible only to the maker | No: same as YouTube |

When YouTube or Pinterest approves the app, change `"mode": "manual"` to `"postiz"` in the client file.

## Add another agency client
1. In Postiz, connect the client's accounts and put them in a **group** with the client's name.
2. Copy `clients/example.json` to `clients/<client>.json`; set `postiz_group`, hours and wording rules.
3. Add `content/<client>/queue.json`, restart, and pair the approver with `/pair <client> <code>`. One agency group with a topic per client works well: send `/usehere <client>` in each topic.

If a client has no Meta app of its own, set `"mode": "buffer"` for Instagram and Facebook in its file, connect those accounts in the client's Buffer account (the free plan has 3 channels), and put that account's API key in `BUFFER_KEY_<CLIENT ID>` (one line per client in `compose.yml`). LinkedIn works the same way if it has no app either. Until the key is there, the robot sends the captions to post by hand.

Each client has its own approvers, hours, rules and queue. Ten clients with six accounts each is 60 accounts; a self-hosted Postiz has no account limit.

## Keep it safe
- Update Postiz every month. Never go below 2.21.8 (CVE-2026-48781).
- This repository is public: no tokens, keys or client documents in it.
