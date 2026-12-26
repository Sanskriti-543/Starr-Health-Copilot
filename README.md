# Starr Health Claims Copilot

An officer-facing prototype for health-insurance claim review. It combines a Supabase-backed claims workbench, secure document storage, deterministic M7 rule checks, AI-assisted policy wording analysis with quotation verification, rule-based risk indicators, and a SOAP XML sandbox adapter.

> **Prototype notice:** This is a competition/demo prototype, not a production insurance adjudication system. AI output and risk indicators are decision support only. An authorised officer must verify the evidence and make every claim decision.

## Features

- **Claims dashboard and workbench:** live claim counts, claim list, claim detail and status history.
- **Authentication:** Supabase Auth session handling; protected dashboard, claims, documents, policy, audit and SOAP sandbox routes.
- **Claim documents:** PDF/JPEG/PNG upload to a private Supabase Storage bucket, document metadata in `claim_documents`, and short-lived signed links for viewing. Officers can request Gemini-assisted text extraction from an uploaded PDF or image and keep the transcription in a separate read-only evidence panel, distinct from officer-entered claim details and editable officer notes.
- **M7 deterministic rules:** admission-date effective date, day-care classification, room-rent/proportionate deduction exemptions for M7 day-care, non-network co-pay, age co-pay and 30% combined cap.
- **AI policy review:** Gemini API analysis of supplied claim/policy text. Officers can load a claim’s uploaded documents and extract text into a separate read-only evidence panel. The review API compares detected patient/date/amount fields with claim master data when available and reports screening findings. Returned policy quotations are checked against the exact supplied policy text; unverified quotations are excluded. The AI cannot approve or reject a claim.
- **Risk indicators:** checks for date inconsistencies, possible duplicate treatment, missing document types, unusually high comparable bills and repeated claim patterns. These are not proof of fraud and do not trigger automatic rejection.
- **SOAP core adapter sandbox:** XML request serializer and simulated acknowledgement. No external core system is contacted until a real endpoint, WSDL contract and credentials are configured.
- **Audit logs:** officer decision history.

## Technology

- Next.js 16 / React 19 / TypeScript
- Supabase Auth, Postgres and private Storage
- Google Gemini REST API
- Vitest

## Requirements

- Node.js 20.9+ (use the current supported LTS release for deployment)
- npm
- A Supabase project with the tables, policies and private Storage bucket described below
- Google AI Studio API key for AI policy review (optional for other app features)

## Local setup

1. Install dependencies:

   ```bash
   npm.cmd ci
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env.local`. If PowerShell blocks npm scripts under the execution policy, run `npm.cmd ci`, `npm.cmd run dev`, `npm.cmd test`, and `npx.cmd tsc --noEmit`.

3. Fill in `.env.local` with your own Supabase project URL, publishable key and Gemini API key. Never commit `.env.local` or share it publicly.
4. Configure the Supabase database and Storage objects/policies used by the app. The required tables are `claims`, `claim_documents` and `audit_logs`; the private Storage bucket is `claim-documents`. The decision form also calls the `record_claim_decision` RPC. Recreate these using your project SQL/migrations before running the application.
5. Start the development server:

   ```bash
   npm.cmd run dev
   ```

6. Open `http://localhost:3000` and sign in with an officer account created in Supabase Auth.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon client key |
| `GEMINI_API_KEY` | Server-side Gemini key used by `/api/policy-review` and `/api/extract-document` |

Do not use a Supabase service-role key in browser code. Do not expose `GEMINI_API_KEY` through a `NEXT_PUBLIC_` variable.

## Verification commands

```bash
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd test
npm.cmd run build
```

The test suite covers the deterministic M7 rules, risk-screening functions, SOAP XML serialization and document validation. AI policy review requires network access and a valid Gemini key, so it is not part of the offline unit test suite.

## M7 rule notes

- M7 applies based on **admission date on or after 1 January 2027**, not processing date.
- For M7 claims, day-care is identified when the discharge summary mentions “day care”/“day-care” or admission and discharge dates are the same.
- M7 day-care claims are exempt from room-rent capping and proportionate deduction.
- A 15% non-network co-pay is applied after other deductions. Smart policy age co-pay (10% from age 61) or Senior policy co-pay (20%) is combined with it, capped at 30%.
- Unknown hospital network status requires officer review; the non-network co-pay is not applied until status is confirmed.
- Claims admitted before the effective date retain the prior classification and do not receive the new M7 non-network co-pay.

## Document text extraction

- In AI Policy Review, enter a claim number and select **Load claim documents**. Choose **Extract text** beside a PDF/JPEG/PNG document to send the private stored file to the server-side Gemini document endpoint.
- The server checks the signed-in user, confirms the document belongs to the selected claim using the `claim_documents` row and the user’s Supabase RLS permissions, downloads it from the private `claim-documents` bucket, and sends the bytes to Gemini. The browser never receives the Gemini API key or a storage service-role key.
- Extracted text is kept separately in the current browser review session and is not permanently saved as a separate database field. It is sent separately to the policy-review endpoint; officer notes remain distinct. Officers must compare it with the original document because OCR/AI transcription can misread names, dates, amounts and medical terms.
- Processing is limited to PDF/JPG/JPEG/PNG files up to 10 MB. It requires a valid Gemini API key, network access and model availability. The extraction endpoint uses Gemini 3.5 Flash Lite document/image input (model availability is controlled by Google AI Studio).

## Important implementation boundaries

- **Document extraction is AI-assisted transcription, not guaranteed OCR accuracy.** It does not replace manual verification or create a permanent extracted-text record.
- **SOAP is a sandbox adapter only.** No real insurer core system was available for integration testing.
- **Fraud checks are heuristic screening rules.** They can produce false positives and must not be used as an automatic fraud verdict.
- **Production hardening remains necessary:** confirm least-privilege RLS and Storage policies, role-based officer permissions, retention controls, audit immutability, rate limiting, monitoring, backups, and a real SOAP contract before handling live patient data.

## Demo flow

1. Sign in as an officer.
2. Open Claims and select a claim.
3. Review the claim risk indicators and upload/view supporting documents.
4. Run AI Policy Reasoning using actual policy wording and inspect the verified quotations and missing evidence.
5. Record an officer decision and inspect Audit Logs.
6. Open SOAP Sandbox to demonstrate the XML boundary and clearly labelled simulated acknowledgement.

## Evals

`npm run eval` runs 11 M7 cases. 26 Dec 2026: **before QA fixes 7/11, after 11/11**. Details in `docs/QA-REPORT.md`. These test the rules engine only, not document extraction.

## AI usage log

Development used AI assistants: ChatGPT for guidance, and Claude for QA, fixes, tests and documentation on 26 Dec 2026. Add any other tools you used.


Gemini is used only for policy-language reasoning over the claim details and policy wording explicitly supplied to the API. The prompt instructs the model not to invent clauses, to return exact quotations, to identify missing evidence and uncertainty, and not to make the final claim decision. The server independently checks each quotation against the submitted policy text before displaying it as verified. AI output remains advisory and requires officer review.
