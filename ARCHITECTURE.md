# Architecture (as built)

```mermaid
flowchart LR
  O[Officer browser] --> N[Next.js app]
  N --> A[Supabase Auth]
  N --> D[(Postgres: claims, claim_documents, audit_logs)]
  N --> S[(Private bucket: claim-documents)]
  N --> E[/api/extract-document/] --> G[Gemini]
  N --> P[/api/policy-review/] --> G
  O --> R[Rules engine in TypeScript]
  O --> X[SOAP sandbox serializer, no network call]
```

## Data model (inferred from the code; add the SQL migrations to the repo)
- `claims`: id, claim_number, patient_name, hospital_name, admission_date, discharge_date, total_bill, claim_type, network, status, created_at
- `claim_documents`: id, claim_id, file_name, file_path, document_type, uploaded_by, created_at
- `audit_logs`: id, claim_id, previous_status, new_status, reason, action_by, created_at
- RPC `record_claim_decision(p_claim_id, p_new_status, p_reason)`

## Trade-offs
- Money is calculated in code, never by the model. The model only reads and quotes.
- The assessment is stored as text in the audit reason. No migration was needed, but it cannot be queried by field.
- Network status set by an officer is recorded in the decision; `claims.network` is not updated.

## Rolling out M7 with claims in the queue
1. The rule version is chosen by admission date, not processing date.
2. No data migration and no rewrite of stored claims.
3. Decided claims are not recalculated.
4. Every new decision records `pre-M7` or `M7`.
5. Rollback is redeploying the previous version; the database schema is unchanged.

## Known gaps
No queue or async ingestion, no live SOAP integration, no test hook. Documents are sent to Gemini's global endpoint, which does not meet the India data-residency requirement.
