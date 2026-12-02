# Database export

This folder is the database deliverable for Chai & Grill. Each file holds one MongoDB
collection, written by `npm run export-db`:

| File | Collection |
| --- | --- |
| `users.json` | Customer and admin accounts (bcrypt password hashes only, never plain passwords) |
| `categories.json` | Menu categories and their tab order |
| `menuitems.json` | Menu items and deals, with prices in PKR and stock levels |
| `carts.json` | Saved shopping carts (one per user) |
| `orders.json` | Orders with price snapshots, customer details and status history |
| `settings.json` | Delivery charge, free-delivery threshold, open/closed, WhatsApp number |
| `counters.json` | Counter used to generate order numbers such as CG-1009 |

The files use MongoDB Extended JSON (`{"$oid": …}`, `{"$date": …}`), so ids and dates
are kept when you import them again:

```bash
mongoimport --uri "<MONGODB_URI>" --collection menuitems --jsonArray --file database/menuitems.json
```

To rebuild the data from scratch, run `npm run seed`, then `npm run export-db`.
