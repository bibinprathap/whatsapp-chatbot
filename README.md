# WhatsApp ordering chatbot

[![Tests](https://github.com/bibinprathap/whatsapp-chatbot/actions/workflows/test.yml/badge.svg)](https://github.com/bibinprathap/whatsapp-chatbot/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-176b4d)](LICENSE)
[Português do Brasil](README.pt-BR.md)

Build a WhatsApp shop with Node.js, Baileys and SQLite. Customers can pick products by number, add more items and send a delivery address. Enable OpenAI if you also want to turn messages like “Two apples and a milk” into a cart.

**[Try the browser demo](https://bibinprathap.github.io/whatsapp-chatbot/)** · [Run locally](#quick-start) · [Customize the menu](CUSTOMIZE.md) · [Watch the video](https://youtube.com/shorts/Rq6Fv2Gn44U)

| Customer sends | What happens |
| --- | --- |
| `Hi`, then `1` | The bot shows the menu and prices. |
| `2`, `2`, `1` | Two apples and one milk go into the cart. |
| `#`, then `10 Sample Street` | The bot shows an R$ 18.00 subtotal and asks how the customer wants to pay. |
| `Cash` | The bot summarizes the request and pauses for a human. |

Each entry above is a separate message. The browser demo simulates the cart with sample data. It never contacts WhatsApp or OpenAI.

## Quick start

Use Git, npm and Node.js 22 or 24. Try the real order handlers with a temporary SQLite database before connecting a phone.

```sh
git clone https://github.com/bibinprathap/whatsapp-chatbot.git
cd whatsapp-chatbot
npm ci
npm run demo
```

The demo prints the conversation, checks that checkout finished and removes the temporary database. No account or API key is needed. Run `npm test` for the automated checks.

**Engineering notes** · [How a R$ 3.25 tea exposed a WhatsApp checkout bug](https://bibinprathap.github.io/whatsapp-chatbot/checkout-testing.html)

## Connect WhatsApp

1. Use a dedicated test account. This bot uses **Baileys**, an unofficial WhatsApp Web integration. Review WhatsApp’s terms before connecting. The server can reply to incoming chats and send reminders.
2. Run `npm run dev`. On the test phone, open **Linked devices → Link a device** and scan the terminal QR code.
3. Send `Hi` from **another account**, then `1`. The bot skips its own messages. Send `*` during cart or address entry to cancel.
4. Press Ctrl+C to stop the server. Unlink the test device on your phone when finished.

The sample shop records a payment preference. A person still needs to confirm delivery, collect payment and fulfill the order. The final stage pauses automatic replies. There is no built-in staff inbox or automatic restart after handoff.

## Optional AI ordering

Copy [`.env.example`](.env.example) to `.env`, fill in `OPENAI_API_KEY` locally and restart. `OPENAI_MODEL` defaults to `gpt-4o-mini`. Leave the key blank or unset to keep menu-only ordering.

With a key configured, try “I want two apples and one milk delivered to 10 Sample Street” in a fresh conversation. The bot checks the returned product IDs against [the catalog](src/menu.js). If extraction fails, the regular menu handler receives the message. OpenAI is the only built-in model provider and API use may incur charges.

## Customer data and logs

- SQLite stores WhatsApp identifiers, carts, delivery addresses and timestamps in `botwhatsapp.db`. Keep the database, its sidecar files, backups and `tokens/` credentials private. Runtime files are ignored by Git. Older commits contain previously tracked database files.
- When AI ordering is enabled, qualifying message text and the menu go to OpenAI. Messages may include personal details. Menu-only mode makes no OpenAI requests.
- Application logs show connection status, processing outcomes, recovery counts and generic errors. SQL tracing is disabled. The app omits raw messages, parsed orders, addresses, WhatsApp identifiers and raw exceptions. Keep terminal output private because it can display a pairing QR code.
- [Cart recovery](src/cron_jobs.js) checks every ten minutes for carts idle for over an hour. Review reminder behavior and customer consent before running the bot with real customers.

## Explore the code

| Goal | Start here |
| --- | --- |
| Change products, prices or delivery areas | [Shop customization guide](CUSTOMIZE.md) |
| Trace a message from Baileys to SQLite | [Architecture and state diagram](ARCHITECTURE.md) |
| Change menu prompts or checkout | [Stage handlers](src/stages) |
| Inspect order extraction | [OpenAI tool definitions](src/nlp/openai.js) and [cart builder](src/nlp/parser.js) |
| Reproduce a bug or contribute a fix | [Contributing guide](CONTRIBUTING.md) · [Issues](https://github.com/bibinprathap/whatsapp-chatbot/issues) |

If this example helped you build a bot, **star the repository** so you can find it again.

[MIT license](LICENSE) · [Bibin Prathap](https://www.linkedin.com/in/bibin-prathap-4a34a489/) · [YouTube](https://www.youtube.com/@bibinprathap8175) · [Support the project](https://www.buymeacoffee.com/bibinprathap)
