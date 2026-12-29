# Architecture

The application is a stateful Node.js process that connects to WhatsApp through Baileys, persists each customer's conversation in SQLite, and supports both natural-language and menu-based ordering.

<p align="center">
  <img src="./bibinprathap-whatsapp-chatbot-diagram.png" alt="WhatsApp chatbot architecture diagram" width="900"/>
</p>

### Runtime components

| Component | Responsibility |
|-----------|----------------|
| `src/server.js` | Creates the Baileys socket, manages QR login and reconnection, receives messages, and sends replies. |
| `src/nlp/` | Pre-filters messages, calls OpenAI function tools, validates menu item IDs, builds the cart, and generates summaries. |
| `src/stages.js` + `src/stages/*.js` | Routes deterministic menu navigation through stages 0-5 and abandoned-cart recovery stage 99. |
| `src/storage.js` | Provides state read/write helpers over SQLite and exposes stage and abandoned-cart queries. |
| `src/db.js` | Opens `botwhatsapp.db`, enables WAL mode, and creates the `user_state` table. |
| `src/cron_jobs.js` | Checks every 10 minutes for carts inactive for one hour and sends recovery messages. |
| `src/menu.js` | Defines the available products and prices used by both menu and AI flows. |
| `tokens/session-name/` | Stores Baileys credentials for reconnecting without scanning the QR code again. |

### Message processing flow

1. Baileys receives a text message and passes the sender's JID and text to `src/server.js`.
2. `getState()` loads the customer's stage, cart, address, and other JSON state data from SQLite.
3. The NLP processor runs first when enabled and when the message passes its keyword pre-filter.
4. OpenAI extracts a `create_order` or `not_an_order` result. The processor validates extracted item IDs against `src/menu.js`, builds the cart, and updates SQLite.
5. If NLP is disabled, does not match an order, or processing fails, the message falls back to the stage handler for the customer's current stage.
6. The selected handler updates state and returns text that `src/server.js` sends back through Baileys.

### Conversation state machine

| Stage | Name | Purpose |
|-------|------|---------|
| `0` | Welcome | Presents the initial menu and support options. |
| `1` | Main menu | Handles order, delivery-rate, and attendant choices. |
| `2` | Cart | Accepts menu item codes and collects the cart until `#` is entered. |
| `3` | Address | Collects the delivery address for a traditional menu order or AI cart without an address. |
| `4` | Order details | Processes the final order details before the attendant stage. |
| `5` | Attendant | Pauses automatic replies for manual follow-up. |
| `99` | Abandoned cart recovery | Responds to the cron-generated recovery message. |

### Data model

SQLite stores one row per WhatsApp customer:

```text
user_state
├── phone_number TEXT PRIMARY KEY  // WhatsApp JID, for example: 15551234567@s.whatsapp.net
├── stage INTEGER                  // Current conversation stage
├── state_data TEXT                // JSON containing cart items, address, and other state
└── last_updated_at INTEGER        // Epoch milliseconds used for abandonment detection
```

The database is initialized at startup and uses write-ahead logging (WAL) for more reliable concurrent reads and writes.
Default settings:

- Auth tokens live under `./tokens/session-name`. Unlink the device from your phone to revoke the session.
- Cron job interval defaults to `*/10 * * * *` (run every 10 minutes).
- Abandoned cart detection triggers after 1 hour of inactivity; tweak `ONE_HOUR_AGO` inside `src/cron_jobs.js` as needed.
