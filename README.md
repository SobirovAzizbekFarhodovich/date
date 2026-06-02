# Date Invitation

Static date invitation page with a Telegram notification endpoint.

## Local Run

Create `.env` from `.env.example`, then run:

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## Vercel

Set these Environment Variables in Vercel:

```text
TELEGRAM_BOT_TOKEN
TELEGRAM_CHAT_ID
```

Then deploy or redeploy the project. `vercel.json` rewrites `/send-telegram` to `/api/send-telegram`.
