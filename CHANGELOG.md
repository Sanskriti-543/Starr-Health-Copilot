# Changelog

## 2026-12-26: M7 hardening after QA

**What changed**
- Day-care wording is detected across line breaks, double spaces and unusual hyphens. Negated wording is flagged for an officer.
- Invalid dates and negative amounts are refused. Before, they fell back to old rules or gave a negative payable.
- The officer can set the network status when it is unknown.
- Age and policy type have no defaults. Approval needs a completed assessment.
- Claim type, rule version, network and co-pay are written into the decision reason.
- Document checks read day-first dates, `Rs.`/table amounts and grand totals.
- AI quotations need 20+ characters; human review is always required.

**Why:** the M7 change request from Starr Health, and defects found in testing.

**Not in this release:** test hook `claim_type`, and M7 interaction with non-payables, waiting periods and the cataract sub-limit (not yet implemented).

**Ship date:** add the date you deploy.
