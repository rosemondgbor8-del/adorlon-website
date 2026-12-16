# Research Desk data model

The planned private database is represented in `supabase-schema.sql`. It is deliberately separate from the public JSON index.

## Main records
- **Members:** authorised Research Desk users and their roles.
- **Sources:** approved and candidate sources, coverage, update pattern and reuse notes.
- **Projects:** research briefs, scope, assignment, workflow status and target audience.
- **Evidence:** claim-level source trail, dates, method, corroboration and verification result.
- **Reviews:** dated verification/editorial/review decisions with reviewer and rationale.
- **Publication queue:** approved public record payload, publication status and review dates.

## Data integrity rules
- Every evidence record belongs to a project and references a source.
- A source is not automatically trusted merely because it is in the registry.
- Every verification decision records reviewer, date, status and rationale.
- Every public publication must link to an approved project and have editor approval.
- Draft and internal records are never exposed to anonymous website visitors.
- Public content is exported only after approval; the public site must not query private tables.
- Keep credentials and API keys in provider secret settings, never in GitHub source files.

## Access roles
- **admin:** manage members, all research records and publication approvals.
- **researcher:** create and update assigned projects, sources and evidence.
- **verifier:** inspect evidence and record verification decisions.
- **editor:** review, approve, reject and prepare publication records.
- **reader:** read internal records only; no edits.

Assign the minimum role required. Remove access promptly when a person leaves.
