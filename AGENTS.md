# ShopLedger — agent notes

## Stack (today)

- Node.js + Express 4 + body-parser
- Static UI in `public/` (plain HTML/CSS/JS, no framework)
- Single JSON database: `data/db.json`
- No test runner dependency; use built-in `node:test` / `node --test`

## Commands

- `npm install` — install dependencies
- `npm start` — run server on port 3000 (`config.port`)
- `node --test` — run tests

Do not commit `package-lock.json` for this workshop. Placing orders mutates `data/db.json`; restore with `git checkout data/db.json` if needed.

## Module map

| Path | Role |
|------|------|
| `server.js` | Express app, static files, printable invoice route |
| `config.js` | Port, shop identity, HSN GST slabs, coupons, admin key |
| `routes/products.js` | Product catalog API |
| `routes/orders.js` | Place / list / cancel orders |
| `routes/customers.js` | Customer Khata API |
| `routes/reports.js` | Dashboard, GST reconciliation, pricing preview |
| `lib/store.js` | Read/write `data/db.json` |
| `lib/inventory.js` | Sellable stock check, reserve, release |
| `lib/pricing.js` | Subtotal, coupon discount, HSN GST totals (checkout) |
| `lib/tax.js` | HSN rate lookup, CGST/SGST split |
| `lib/coupons.js` | Coupon validate + discount (incl. maxDiscount) |
| `lib/orders.js` | Order add / get / list / cancel |
| `lib/ledger.js` | Khata charge, settle, reverse |
| `lib/invoice.js` | Accountant tax-invoice figures + HTML |
| `lib/reports.js` | Dashboard summary + GST audit rows |
| `lib/dates.js` | DD/MM/YYYY helpers |
| `data/db.json` | Products, orders, customers, settlements, audit log |
| `public/` | POS / History / Khata / GST Audit UI |

## Rules for changes

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never touch `data/db.json` — use in-memory fixtures only.
4. Add no dependencies.
