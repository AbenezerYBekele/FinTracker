# FinTracker

[![CI](https://github.com/AbenezerYBekele/FinTracker/actions/workflows/ci.yml/badge.svg)](https://github.com/AbenezerYBekele/FinTracker/actions/workflows/ci.yml)

A cross-platform personal finance app built with **React Native, Expo and TypeScript**. Track income and expenses, see your balance at a glance, and add transactions by **photographing a receipt**: Google Gemini reads the merchant, total and category, and you confirm before anything is saved.

<p align="center">
  <img src="https://github.com/user-attachments/assets/f75c34e6-2bcf-4c64-af1a-c9419046599a" alt="Dashboard" width="160"/>
  <img src="https://github.com/user-attachments/assets/842010eb-a80d-4240-ae15-355483cefaa1" alt="Create transaction" width="160"/>
  <img src="https://github.com/user-attachments/assets/f17406f9-4372-473b-8f58-675f6df17ecf" alt="Receipt scanner" width="160"/>
  <img src="https://github.com/user-attachments/assets/5eb29aac-792d-40a3-a790-860c1360c3ed" alt="Camera view" width="160"/>
  <img src="https://github.com/user-attachments/assets/04c73922-8317-4ae1-bf2a-e8775589f699" alt="Extracted receipt" width="160"/>
</p>

## Features

- **Authentication** with [Clerk](https://clerk.com): sign up with email verification, sign in, sign out and protected routes.
- **Dashboard** with total balance, income and expenses, plus pull-to-refresh. It refetches automatically when you return to it.
- **Manual entry** of income or expenses with categories and input validation.
- **AI receipt scanning**: take a photo, Gemini extracts `{ title, amount, type, category }` as structured JSON, and the result opens in the transaction form for **human review before saving**.
- **Receipt photos stored on the device** as files, not in AsyncStorage, so storage limits are never hit.
- **Error handling** with readable messages, retry on failure, and no `NaN` balances.

## Architecture

```mermaid
flowchart LR
    subgraph App["Expo app"]
        Screens["Screens<br/>app/"] --> Hooks["Hooks<br/>useTransactions, useReceipts"]
        Hooks --> Services["Services<br/>apiClient, transactions, receiptScanner"]
        Screens --> Lib["lib/<br/>money, validation, receiptParser"]
    end
    Services -- "Bearer token" --> API["FinTracker API<br/>Express + Postgres on Render"]
    API --> Gemini["Google Gemini"]
    Screens <--> Clerk["Clerk auth"]
```

| Layer | Responsibility |
|---|---|
| `app/` | Screens and routing (Expo Router, file-based). `(auth)` and `(app)` route groups enforce sign-in. |
| `hooks/` | Screen state: loading, errors, refresh (`useTransactions`) and on-device receipt photos (`useReceipts`). |
| `services/` | All network I/O. `apiClient` adds the Clerk session token, normalizes errors and parses JSON. |
| `lib/` | Pure, unit-tested logic: money formatting and rounding, validation, AI response parsing, config. |
| `types/` | Shared domain types (`Transaction`, `Summary`, `ReceiptScanResult`, …). |
| `components/`, `styles/`, `constants/` | Reusable UI, styles, theme colors and the category list. |

### Design decisions

- **The AI suggests; the user confirms.** Scanned values pre-fill the normal transaction form instead of being saved directly, so a misread total never becomes a real record.
- **Structured output over text parsing.** Gemini is called with `responseMimeType: application/json` and a response schema. The parser still accepts `Key: value` text as a fallback and never throws.
- **No secrets in source.** All configuration comes from `EXPO_PUBLIC_*` env vars. The intended production setup sends receipt images to a backend endpoint that holds the Gemini key. Calling Gemini directly from the app is a development-only fallback.
- **Every API request is authenticated.** The client sends the Clerk session token as `Authorization: Bearer …` so the server can derive the user from a verified token instead of trusting a user id in the URL.
- **One money convention.** Expenses are stored as negative amounts and rounded to cents in exactly one place (`lib/money.ts`).

## Tech stack

TypeScript (strict) · React Native 0.79 · Expo SDK 53 · Expo Router · Clerk · Google Gemini 2.5 Flash · expo-image-picker / expo-file-system · Jest + React Native Testing Library · ESLint · GitHub Actions

## Getting started

### Prerequisites

- Node.js 20+
- A [Clerk](https://dashboard.clerk.com) application with email + password sign-in
- The [FinTracker API](https://github.com/AbenezerYBekele/AiReceiptScanner) running locally, or the hosted instance
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) or a receipt scan endpoint

### Setup

```bash
git clone https://github.com/AbenezerYBekele/FinTracker.git
cd FinTracker
npm install
cp .env.example .env.local   # then fill in the values
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` to open an Android emulator or iOS simulator.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes | Clerk publishable key |
| `EXPO_PUBLIC_API_URL` | no | Transactions API base URL (defaults to the hosted instance) |
| `EXPO_PUBLIC_RECEIPT_SCAN_URL` | one of these two | Backend endpoint that accepts `{ image, mimeType }` and returns `{ title, amount, type, category }` |
| `EXPO_PUBLIC_GEMINI_API_KEY` | one of these two | **Local development only.** Lets the app call Gemini directly. |
| `EXPO_PUBLIC_CURRENCY` | no | ISO 4217 currency code for display, e.g. `USD`, `EUR`, `ETB` (default `USD`) |

> `EXPO_PUBLIC_*` values are bundled into the app, so never put a production secret in them.

### Backend

The REST API is in **[AbenezerYBekele/FinTrackerBackend](https://github.com/AbenezerYBekele/FinTrackerBackend)** (Express, Neon Postgres, Clerk, Gemini). It verifies the Clerk token on every request and scopes every query to that user.

### Backend API contract

| Method | Path | Body / response |
|---|---|---|
| `GET` | `/transactions/:userId` | `Transaction[]` |
| `GET` | `/transactions/summary/:userId` | `{ balance, income, expenses }` |
| `POST` | `/transactions` | `{ user_id, title, amount, category, type }` |
| `DELETE` | `/transactions/:id` | – |
| `POST` | `/receipts/scan` | `{ image, mimeType }` → `{ title, amount, type, category }` |

All requests carry `Authorization: Bearer <Clerk session token>`.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start the Expo dev server |
| `npm test` | Run the Jest test suite |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |
| `npm run test:coverage` | Tests with a coverage report |
| `npm run lint` | ESLint (Expo config) |

CI runs the type check, lint, tests and an Android production bundle on every push and pull request.

The tests cover the pure logic in `lib/`, the API client and receipt scanner, both hooks, the transaction form (validation, saving, receipt review) and the sign-up flow with email verification.

## Project structure

```
app/
  _layout.tsx            Clerk provider
  (auth)/                sign-in, sign-up (+ email verification)
  (app)/                 dashboard, create/review transaction, receipt scanner
components/              BalanceCard, TransactionItem, AuthInput, ...
hooks/                   useTransactions, useReceipts
services/                apiClient, transactions, receiptScanner
lib/                     money, validation, receiptParser, format, errors, config
types/                   shared domain types
constants/, styles/      categories, theme colors, StyleSheets
```

## Roadmap

- [ ] Charts and monthly budgets per category
- [ ] Edit existing transactions
- [ ] Offline queue that syncs when back online
- [ ] Store amounts as integer cents end to end
