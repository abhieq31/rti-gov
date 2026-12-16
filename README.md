# RTI Online, unofficial

A citizen-first concept for a Central Government Right to Information request: start from the record you want, and leave with a prototype number and a statutory due date.

**Not a Government of India service.** Nothing here is filed, paid, or sent to [rtionline.gov.in](https://rtionline.gov.in/).

[Open the live concept](https://rti-gov.vercel.app/)

![Homepage: describe the record, then start a Central request](docs/home.png)

## Quickstart

Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The known synthetic case:

| | |
| --- | --- |
| Registration | `RTI/MORLY/2026/804271` |
| Email | `aarav.demo@example.in` |
| Security code | `RTI26` |
| Payment id | `RTIDEMO240822118` |
| Login | `aarav.demo` / `rti@2026` |

Dates on that sample case move with the India calendar, so the 30-day clock is still open on the day you look.

`npm test` checks the clocks. `npm run vercel-build` is the production build used by the live site.

## How it works

The homepage takes one sentence. The request flow suggests a Central public authority from those words, asks for contact details, and keeps a receipt in this browser: registration number, fee (₹10, or ₹0 with a BPL certificate), and a due date 30 days out — or two days when life-or-liberty is selected. Status, a ₹0 first appeal, history and payment lookup read that same browser storage. The interface is in English and Hindi. State and Delhi NCT requests are turned away before any fee.

## Limitations

- Unofficial prototype. No government, identity, or payment system is connected.
- Authorities, disclosures, receipts and the security code are synthetic.
- Hindi covers the interface. It is not a legal translation of the Act.
- The clocks are the ordinary 30-day, 48-hour and 45-day rules, not every statutory exception.
- Laid out for a phone width, with keyboard focus, a skip link and text contrast aimed at WCAG 2.2 AA. It has not had a formal audit with assistive technologies.
