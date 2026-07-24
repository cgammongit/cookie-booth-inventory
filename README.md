# Cookie Booth Inventory

A scanner-first, multi-device inventory and sales dashboard for Girl Scout
cookie booths. Built for fast operation by volunteers who should not need to
touch a spreadsheet between transactions.

## Features

- Barcode-driven box sales with immediate inventory updates
- Nine Little Brownie Bakers varieties
- Starting, sold, and remaining inventory at a glance
- Shared D1-backed booth state with five-second device synchronization
- Low-inventory warnings and overselling protection
- Editable prices and starting inventory in Admin mode
- One-click undo for the most recent sale
- CSV audit-log export
- Fullscreen kiosk mode
- Dark theme by default with a persistent light-theme option
- Responsive controls designed for laptops, tablets, and booth touchscreens

## Cookie catalog

Thin Mints, Samoas, Tagalongs, Trefoils, Do-Si-Dos, Adventurefuls, Lemon-Ups,
Toffee-tastic, and ExploreMores. Default price is $6 per box and can be changed
in Admin mode.

## Architecture

The Vinext interface calls a small server API backed by Cloudflare D1. Product
and event tables provide synchronized inventory plus an auditable transaction
history. The scanner behaves like a keyboard: scan a registered barcode and its
trailing Enter records the sale.

## Local development

```bash
npm ci
npm run dev
```

The local preview shows a safe demo inventory if its D1 database is not
available. Hosted deployments use the shared database.

## Verification

```bash
npm run lint
npm test
```

## Portfolio note

This project demonstrates operational workflow design, transactional state,
responsive UX, accessibility, auditability, and secure server-side persistence.
It contains no customer, payment, or child data.
