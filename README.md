# MoneyLens

MoneyLens is a personal full-stack project that turns a PDF bank or credit-card statement into structured transactions, deterministic financial insights, and AI-assisted explanations. It explores secure user-scoped data flows, PDF text extraction, validated LLM output, and a responsive financial dashboard.

**Mohak Bhattacharya**<br>
B.Tech — Computer Science and Engineering<br>
Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar, India

## Problem and objective

Statements are difficult to inspect line by line. MoneyLens lets a signed-in user upload a PDF, extracts its machine-readable text locally in the backend, uses Gemini for transaction extraction and categorisation, validates the structured result, then calculates totals and chart data in Python. The aim is understandable spending analysis without treating LLM output as the source of financial calculations.

## Verified features

- Supabase Auth sign-in/sign-up and protected dashboard routes.
- User-scoped statement upload to the `bank-statements` Supabase Storage bucket.
- PDF-only client and backend validation, with a 10 MiB backend limit and a 100,000-character extracted-text limit.
- pdfplumber text extraction from uploaded PDF bytes.
- Gemini 2.5 Flash transaction extraction and category assignment with JSON/Pydantic validation.
- Deterministic income, expense, savings, largest-expense, and top-spending-category calculations.
- Statement history, delete, retry-analysis, insight charts, pagination, budgets, AI summaries, recommendations, and statement-scoped chat.
- Responsive desktop sidebar and mobile overlay drawer.

## Architecture

```text
Next.js / React client
  ├─ Supabase Auth and Storage upload
  └─ Bearer-token requests to FastAPI
             │
             ▼
FastAPI routers + ownership checks
  ├─ Supabase PostgreSQL / Storage
  ├─ pdfplumber extracts local PDF text
  ├─ Gemini 2.5 Flash returns JSON transactions/categories
  ├─ Pydantic validates AI output
  └─ Python Decimal-based insight calculations
             │
             ▼
Dashboard, charts, budgets, and chat UI
```

## PDF-to-dashboard pipeline

1. The frontend validates the chosen file, uploads it to Supabase Storage, and creates an `uploads` row for the authenticated user.
2. `POST /process-statement` verifies ownership, downloads the file, validates PDF bytes, and sends bytes to `services/pdf_service.py`.
3. `pdfplumber` extracts text page by page from an in-memory `BytesIO` stream. **No OCR is implemented**; image-only/scanned PDFs are rejected when no readable text results.
4. The backend validates extracted-text length and sends raw text—not the original PDF—to Gemini. This keeps PDF parsing local and avoids a multimodal PDF prompt in the normal pipeline.
5. Gemini 2.5 Flash is prompted for JSON transactions. `ExtractedTransaction` validates calendar-valid ISO dates, positive amounts, descriptions, and credit/debit values.
6. The backend creates transaction IDs in memory, asks Gemini for constrained categories, validates them, and applies categories to the in-memory records.
7. Python performs financial calculations using `Decimal`; the model does not calculate totals. Only after all extraction, AI, category, and insight validation succeeds are prior derived rows replaced and fresh transactions/insight persisted.
8. The dashboard reads the selected statement's insight and transactions through authenticated FastAPI endpoints.

## Technology stack

| Layer | Implementation verified in this repository |
| --- | --- |
| Frontend | Next.js 16.2, React 19.2, TypeScript, Tailwind CSS 4, Recharts 3.9, Supabase JS 2.89, Sonner 2 |
| Backend | Python, FastAPI 0.136, Pydantic 2.13, Uvicorn 0.48 |
| PDF processing | pdfplumber 0.11.9 |
| AI | Google Gen AI SDK 2.10, Gemini `gemini-2.5-flash` |
| Data/Auth/Storage | Supabase PostgreSQL, Auth, and Storage |

## Repository layout

```text
frontend/
  app/                 # App Router pages: landing, login, dashboard
  components/          # dashboard, chart, budget, chat, and UI components
  lib/api.ts           # authenticated FastAPI client
backend/
  main.py              # FastAPI app and CORS configuration
  routes/              # processing, dashboard, AI, chat, and budget endpoints
  services/            # Supabase, PDF, Gemini, validation, and insight logic
  dependencies/        # bearer-token and upload-ownership guards
  tests/               # focused regression tests
```

## API surface

All backend endpoints except browser-side Supabase upload require a Supabase bearer token. Upload-specific endpoints verify ownership before reading, processing, sending statement text to AI, or deleting data.

| Endpoint | Purpose |
| --- | --- |
| `POST /process-statement` | Process or safely reprocess an owned statement |
| `GET /uploads`, `GET /statement-history` | Get current user's statements |
| `GET /insights/{upload_id}`, `GET /transactions/{upload_id}` | Read owned statement analysis |
| `DELETE /statements/{upload_id}` | Delete an owned statement and associated analysis |
| `POST /ai-summary`, `POST /ai-recommendations`, `POST /ask-ai` | Statement-scoped AI assistance |
| `GET /budgets?month=YYYY-MM`, `POST /budgets` | User-scoped monthly budgets |

## Financial correctness and validation

- Gemini provides candidate extracted fields and categories; it is not trusted for arithmetic.
- Pydantic rejects malformed AI JSON, invalid calendar dates, non-positive amounts, unsupported transaction types, and unsupported categories.
- Insight aggregation uses `Decimal` internally and rounds output to two decimal places.
- Income is the sum of `credit` transactions. Expenses, top spending category, and largest expense are derived from `debit` transactions.
- A credit-only statement returns safe spending defaults rather than incorrectly reporting `Income` as a spending category.
- Amounts are currently displayed as INR in the frontend. Multi-currency normalization is not implemented.

## Security and privacy

- The frontend passes the active Supabase access token to FastAPI.
- FastAPI validates bearer-token claims through Supabase and checks statement ownership by `upload_id` plus `user_id` on active statement endpoints.
- Backend secrets remain server-side; frontend receives only `NEXT_PUBLIC_*` configuration.
- CORS allows local development and an optional exact `FRONTEND_ORIGIN` deployment origin.
- Hosted database RLS policies and Storage bucket policy configuration are environment-managed and are **not represented or verified in this repository**. Review them in the Supabase project before production use.
- Statement text is sent to Gemini for extraction, categorisation, summaries, recommendations, and chat. Do not upload statements unless this third-party processing is acceptable for the deployment's privacy policy.

## Local setup

### Prerequisites

- Node.js compatible with Next.js 16
- Python 3.11+ recommended
- A Supabase project and a Gemini API key

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

`frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```

`backend/.env`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_server_side_supabase_key
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_ORIGIN=https://your-production-frontend.example
```

Never commit `.env` files, API keys, access tokens, or statement PDFs.

## Verification commands

```bash
cd frontend && npm run lint && npm run build
cd backend && python -m compileall .
cd backend && GEMINI_API_KEY=test python -m unittest discover -s tests -v
git diff --check
```

The focused backend suite covers deterministic financial calculations, safe PDF size validation, invalid AI JSON handling, and calendar-valid extracted dates. Gemini and Supabase integrations should also be tested with an isolated non-production account before release.

## Known limitations

- Scanned/image-only statements need OCR, which is not implemented.
- The reprocessing path computes and validates new analysis before deleting old derived data, but the final Supabase delete/insert sequence is not a single database transaction.
- Storage deletion and database deletion are separate operations, so cross-service deletion is not atomic; failures are surfaced to the UI.
- Currency is presented as INR; no multi-currency conversion exists.
- AI quality can vary with unusual layouts, ambiguous descriptions, or incomplete source text. Invalid model output is rejected rather than silently accepted.

## Future improvements

- OCR fallback for scanned statements.
- Atomic database replacement through a reviewed PostgreSQL function/RPC.
- A durable processing-status model and background worker for long-running analyses.
- Automated integration tests against a dedicated Supabase test project.
- Multi-currency support and explicit transaction review/correction.

## Author

MoneyLens is a personal full-stack project developed by **Mohak Bhattacharya** to explore financial data processing, PDF extraction, AI-assisted transaction understanding, backend API design, and dashboard development.
