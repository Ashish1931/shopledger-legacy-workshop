# Repository guidance

## Stack

- Node.js with CommonJS modules.
- Express 4 serves the API and the static browser app; `body-parser` parses JSON request bodies.
- The browser UI uses HTML, CSS, and JavaScript without a frontend build step.
- Application data is stored in `data/db.json`; `lib/store.js` reads and writes it synchronously.

## Module map

- `server.js`, `config.js`: Express setup, route mounting, invoice page, and shop, tax, coupon, and inventory settings.
- `routes/`: `products.js` serves catalog and coupons; `orders.js` handles order reads, placement, and cancellation; `customers.js` handles Khata and settlements; `reports.js` serves dashboard, pricing preview, reconciliation, and export endpoints.
- `lib/`: `inventory.js` handles stock; `pricing.js`, `tax.js`, and `coupons.js` calculate totals; `orders.js` and `ledger.js` handle order and customer-account operations; `reports.js` builds summaries and reconciliation; `invoice.js` renders printable invoices; `store.js` persists data and audit entries; `dates.js` provides date helpers.
- `public/`: `index.html`, `js/app.js`, and `css/style.css` make up the browser UI.
- `data/db.json`: current products, customers, orders, settlements, IDs, and audit log.

## Commands

- `npm start` runs `node server.js` and listens on port 3000 by default (or `PORT` when set).
- `npm test` currently runs a placeholder that prints `Error: no test specified` and exits with status 1; no test suite is configured.

## Change rules

- Write **characterization tests** before changing behaviour.
- Change only the module the ticket is about.
- Tests never touch `data/db.json`.
- Add no dependencies.
