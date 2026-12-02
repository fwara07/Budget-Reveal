# BudgetReveal

**Upload a bank statement. See where your money actually went.**

👉 Live: [budgetreveal.com](https://budgetreveal.com)

## What it does

Most people never read their bank statements because they're long, dense PDFs. BudgetReveal turns one into something you can act on in under a minute:

1. **Upload** one or more statements (PDF or CSV).
2. **Extract**: Google Gemini reads the file and pulls out every real purchase, fee, and ATM withdrawal. Balance lines, transfers between your own accounts, and refunds are filtered out.
3. **Categorize**: each transaction gets a category (Groceries, Subscriptions, Utilities…) plus flags for *recurring* and *one-time* spending. You can edit any of them.
4. **Report**: a summary page with charts and a plain-English breakdown of your spending habits, recurring costs, and what stood out.

There's also a demo mode with sample data, so you can try it without uploading anything personal.

## Who it's for

Students and young adults who want a budget but won't fill in a spreadsheet by hand. The value is speed: the tedious part (typing transactions into categories) is done for you, and you only have to review it.

## Why I built it

I built BudgetReveal in late 2025 as an independent project to work with multimodal AI on messy real-world documents. Bank statements are a good test: every bank formats them differently, and the model has to tell spending apart from balances, payments, and transfers. Most of the work went into the extraction prompt and a structured JSON response schema so the output is reliable enough to build a UI on.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| AI | Google Gemini 2.5 Flash via `@google/genai`, structured JSON output |
| UI | Tailwind CSS, Recharts, light/dark theme |
| Data | Prisma |
| Hosting | Vercel |

## Project structure

```
app/
  api/extract/   POST: statement files → transactions
  api/report/    POST: transactions → written analysis
  categorize/    review and edit categories
  summary/       charts and report
components/      upload, modals, filters, report views
lib/ai/          Gemini calls and response schemas
lib/constants/   prompts, demo data, UI copy
```

## Running it locally

```bash
git clone https://github.com/fwara07/Budget-Reveal.git
cd Budget-Reveal
npm install
echo "NEXT_PUBLIC_GEMINI_API_KEY=your-key-here" > .env.local
npm run dev
```

Then open http://localhost:3000.

## What I'd do next

- Move the Gemini key to a server-only variable (no `NEXT_PUBLIC_` prefix).
- Month-over-month comparisons across several statements.
- Export the categorized transactions to CSV.

## Author

Fanuel Wara · [Portfolio](https://fwara07.github.io/Fanuel-Portfolio/) · [GitHub](https://github.com/fwara07)
