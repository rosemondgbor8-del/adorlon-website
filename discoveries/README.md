# a.Dorlon Discovery Publishing Standard

This folder contains the public index used by the Discovery Hub. The website displays only records with `published: true`.

## Publication types

Use one of these values for `type`:
- `research` — explanatory or investigative research.
- `signal` — a timely development that may change quickly.
- `opportunity` — a researched opportunity with clear eligibility or availability details.
- `solution` — a proposed or evaluated response to a defined problem.
- `report` — a substantial research report.

Use one of these values for `division`: `intelligence`, `impact`, or `partnerships`.

## Required record fields

Each public record should contain:
- `id`: stable unique identifier.
- `title`: accurate, descriptive title.
- `summary`: concise explanation of what readers will learn.
- `division`: responsible division.
- `category`: specific subject category.
- `type`: publication type.
- `tags`: searchable keywords.
- `url`: public detail-page path.
- `published`: set to true only after editorial approval.
- `published_at`: original publication date (YYYY-MM-DD).
- `updated_at`: most recent substantive update date (YYYY-MM-DD).
- `last_reviewed_at`: date the key facts and links were checked (YYYY-MM-DD).
- `next_review_at`: planned next review date (YYYY-MM-DD).
- `status`: `current`, `updated`, `under_review`, or `archived`.
- `sources`: list of source names, URLs, and access dates.
- `update_history`: dated summary of meaningful changes.

## Verification and freshness rules

1. Do not publish an opportunity, deadline, statistic, organisation relationship, or funding claim without a traceable source.
2. Distinguish verified facts from analysis, estimates, recommendations and proposals.
3. Signals must show when they were checked and must be reviewed more frequently than evergreen research.
4. When a time-sensitive opportunity closes or changes, update its status promptly. Do not leave expired information presented as available.
5. Keep the original publication date. Change `updated_at` only after a substantive change; change `last_reviewed_at` whenever the facts and sources are checked.
6. Record meaningful changes in `update_history`. Do not silently rewrite material findings.
7. If a source cannot be verified or information is materially uncertain, mark the item `under_review` or keep it unpublished.
8. Archive material that is no longer useful or reliable, while retaining a clear explanation where appropriate.

## Suggested review intervals

These are initial editorial targets, not guarantees:
- Funding, grants, deadlines and open calls: every 2–4 weeks while active.
- Sponsorship and partnership opportunities: monthly.
- Market and industry developments: every 1–3 months.
- Business opportunities: every 3 months.
- Employment, skills and social development research: every 3–6 months.
- General educational research: every 6–12 months.

## Example record shape (do not publish this example)

```json
{
  "id": "sample-record",
  "title": "Example title",
  "summary": "Example summary only; replace with verified research.",
  "division": "intelligence",
  "category": "market-research",
  "type": "research",
  "tags": ["example"],
  "url": "/discoveries/sample-record/",
  "published": false,
  "published_at": null,
  "updated_at": null,
  "last_reviewed_at": null,
  "next_review_at": null,
  "status": "under_review",
  "sources": [],
  "update_history": []
}
```

Never copy the example into the public index as a real discovery.
