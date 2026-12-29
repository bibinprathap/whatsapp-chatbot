# Contributing

Start with [the offline checkout](README.md#quick-start). Use Node.js 22 or 24, run `npm ci`, then `npm test` and `npm run demo`. These checks need neither a WhatsApp account nor an API key.

## Good first changes

- Add a test for canceling at the address prompt and starting a clean cart.
- Test how the menu responds to an unknown product number.
- Translate the quick start into a language you use and check the commands on a fresh clone.

Check [open issues](https://github.com/bibinprathap/whatsapp-chatbot/issues) for overlapping work. Fork the repository and create a branch from `master`. Keep each pull request focused on one change. Include the expected behavior, the checks you ran and whether you used mocks or live services.

## Report a problem

Give the Node.js version, operating system and a minimal sequence of synthetic inputs. For example, try `Hi → 1 → 2 → # → 10 Sample Street`. Describe the first unexpected reply.

Keep QR codes, session keys, real messages, customer details, database files and raw logs out of issues, screenshots and commits. Use a temporary database for tests. The [current test suite](test/ordering.test.js) shows how to isolate it.
