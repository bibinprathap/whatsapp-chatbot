# Adapt the sample shop

## Add an item and check its price

In [src/menu.js](src/menu.js), add this entry inside the exported object after product 5.

```js
6: { description: "Iced tea", price: 4.50 },
```

Use a unique positive integer ID and a numeric price in reais with at most two decimal places. Keep the original IDs stable for the sample demo. Restart the server to load the change.

In a fresh test chat, send each entry below separately.

| Send | Expected result |
| --- | --- |
| `Hi`, `1` | The menu includes iced tea at R$ 4.50. |
| `6`, `6`, `2` | The cart has two teas and one apple. |
| `#`, `10 Sample Street` | The subtotal is R$ 15.00 before delivery. |

[The receipt helper](src/receipt.js) adds the stored item prices. Test price changes with a fresh cart because existing items keep their saved prices. The public browser simulation has a separate fixed catalog.

## Change the conversation

- Replace the shop name and greeting in [stage 0](src/stages/0.js). Keep the commands consistent with [stage 1](src/stages/1.js).
- Edit [the delivery area list](src/stages/neighborhoods.js). A person confirms the actual fee. The displayed rates are informational.
- For optional AI ordering, add product keywords to [the pre-filter](src/nlp/parser.js) if customers use short product names. The model receives the menu automatically. Use a synthetic order to test product matching.
- Review [reminder timing](src/cron_jobs.js) before going live. To disable reminders, remove the `startCronJobs(client)` call and corresponding import in [server.js](src/server.js).

Run `npm test` and `npm run demo` after changes. The sample checks assume the original apple and milk prices. Update the expected totals if you change those products.
