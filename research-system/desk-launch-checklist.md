# Research Desk launch checklist

## Before entering real research data
- [ ] Create a separate Supabase project for the private Research Desk.
- [ ] Review the project region, organisation ownership, recovery email and account security.
- [ ] Run `supabase-schema.sql` in the Supabase SQL Editor.
- [ ] Create the first user through Supabase Authentication.
- [ ] Add that user's UUID to `research_members` with role `admin` using the SQL Editor.
- [ ] Test that an unauthenticated/anonymous session cannot read any Research Desk table.
- [ ] Test that an authenticated account without an active membership cannot read records.
- [ ] Test each role's permissions before inviting anyone else.
- [ ] Keep API keys in Supabase/Cloudflare secret settings only; never commit them to GitHub.
- [ ] Back up the database and document how access can be revoked.

## Before publishing a discovery
- [ ] Project status is approved.
- [ ] Evidence records are checked and material claims corroborated where practical.
- [ ] Verification and editorial review records exist.
- [ ] Reuse and attribution checks are complete.
- [ ] Publication record contains sources, limitations, reviewed date and next review date.
- [ ] Editor explicitly approves the public version.
- [ ] Only the approved public payload is exported to the website.

## Not built yet
This repository currently contains the Research Desk specification and database schema, not a live admin interface. Do not enter confidential records into the public repository. The next implementation stage is creating the Supabase project, securing its membership and testing row-level security before building the phone-friendly dashboard.
