# Grantly

[Open Grantly](https://grantly.uz/) · [Matching rules](src/lib/scholarshipMatch.ts) · [Browser tests](tests/browser.py) · [Latest build](https://github.com/RahmatullohToirov/grantly-uz/actions/workflows/deploy.yml)

Grantly helps students compare scholarship requirements with their profiles, save opportunities and keep track of application deadlines. Each comparison shows which requirements matched, which need clarification and where the profile may fall short.

[![Grantly home page with a sample match available without signing in](docs/home.png)](https://grantly.uz/)

## Try a comparison

Open [grantly.uz](https://grantly.uz/) and select **Try a sample match**. The fictional Campus Computing Award requires an undergraduate in computer science with a minimum GPA of 3.5. Change the GPA while keeping the other two facts fixed. The comparison runs in the browser without an account.

| Sample GPA | Result | Reason |
| --- | --- | --- |
| 3.2 | Possible mismatch | Two matches cannot override a GPA below the minimum. |
| 3.5 | Listed checks match | The threshold is inclusive. |
| 3.9 | Listed checks match | A higher GPA produces the same result for this rule. |
| Not shared | Needs review | The minimum is known, but the student's grade is missing. |

<p align="center">
  <img src="docs/example.png" width="390" alt="The public example explains why a GPA of 3.2 falls short of 3.5">
</p>

## How a match works

A single percentage used to obscure important details. In the [earlier implementation](https://github.com/RahmatullohToirov/grantly-uz/blob/50317b23d661d5c9ee953271181dce48fe459942/src/hooks/useEnhancedMatching.ts), a GPA below the minimum could produce a warning while the eligibility flag stayed true. The [regression test](tests/match.test.mjs) now requires a conflict even when every other criterion matches.

The engine can check education level, field of study, GPA, age, country of residence, nationality, gender and financial need. It evaluates only structured requirements supplied by the listing.

1. A conflicting check yields **Possible mismatch**. The listing stays available for inspection.
2. Missing facts, ambiguous values or a listing without comparable criteria yield **Needs review** when there is no conflict.
3. **Listed checks match** requires at least one check and every check must pass.

The **Suggested** tab shows up to five unsaved, untracked opportunities with no known conflicts. It orders complete matches first, then uses the number of matching checks. Students can open **View Details → Checks** to inspect the same explanation they will see before following the provider's application link.

![Signed-in Checks tab for the fictional Campus Computing Award, showing two matches, a GPA conflict and a deadline today](docs/checks.png)

*Both examples use fictional records. Only the scholarship provider can confirm eligibility, award decisions and exact closing times.*

## Architecture

```mermaid
flowchart LR
  Demo[Public sample] --> Rules
  Auth[Supabase Auth] --> Queries[TanStack Query]
  DB[(Profiles and scholarships)] --> Queries
  Saved[(Favorites and applications)] --> Queries
  Queries --> Rules[TypeScript requirement checks]
  Queries --> Dates[Calendar dates in UTC]
  Rules --> Summary[Comparison and explanations]
  Summary --> DemoResult[Sample result]
  Summary --> Search[Search, saved and suggested]
  Summary --> Details[Details and application preview]
  Dates --> Search
  Dates --> Calendar[Dashboard calendar]
  Search -->|Save or track| Saved
```

| Component | Responsibility |
| --- | --- |
| [Scholarship queries](src/hooks/useScholarships.ts) | Search the catalog, share saved and tracked records across views and recompute comparisons when the profile changes. |
| [Requirement checks](src/lib/scholarshipMatch.ts) | Compare values, normalize degree names and return an explanation per rule. |
| [Deadline handling](src/lib/scholarshipDeadline.ts) | Preserve calendar dates across time zones and include today through day 30 in **Due soon**. |
| [Comparison UI](src/components/MatchSummary.tsx) | Display the result, supporting checks and missing information. |
| [Supabase functions](supabase/functions) | Handle chat, scholarship ingestion and deadline reminders separately from the comparison. |

## Run locally

Use Node.js 24 and npm. The public example and automated checks need no student login.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

The development server defaults to [localhost:8080](http://localhost:8080). The [Supabase client](src/integrations/supabase/client.ts) points to the hosted project. For independent development with real writes, configure a separate Supabase project and update the client and public project settings together. The [migrations](supabase/migrations) assume an existing schema. Keep privileged keys out of browser code.

### Browser verification

After building, use Python 3.11 and Chromium. The local suite intercepts traffic, supplies fictional profiles and listings, and keeps signed-in tests offline.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright==1.50.0
python -m playwright install --only-shell chromium
python tests/browser.py
```

| Check | Coverage |
| --- | --- |
| [Matching](tests/match.test.mjs) | Boundary grades, missing profiles, age limits, ambiguous fields, degree names and ranking order |
| [Dates](tests/deadline.test.mjs) | Leap day, same-day deadlines, missing dates and the 30-day boundary |
| [Browser](tests/browser.py) | Public example at five viewport widths from 320 to 1360 pixels, plus search, saved items, filters, pre-application review and dashboard at three widths |

Use `python tests/browser.py --capture` to regenerate the screenshots. Use `python tests/browser.py --live` to check only the public example on grantly.uz. The [GitHub Actions workflow](.github/workflows/deploy.yml) runs the unit, type, build and offline browser checks before publishing the built site from `main`.

## Limits and next steps

- Free-text requirements and documents still need human review. The app cannot infer all exceptions or predict an award.
- Grade checks assume a 4.0 scale. Other scales and broad categories such as STEM can require clarification.
- Age and deadline comparisons use the current UTC calendar date. Providers may use an earlier cutoff, local time or a different date for age eligibility.
- The tests verify behavior on controlled cases. Measuring real-world matching quality would require provider-verified examples and independent judgments.
