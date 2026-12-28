# Grantly

[Open Grantly](https://grantly.uz/) · [University directory](https://grantly.uz/#directory) · [Matching rules](src/lib/scholarshipMatch.ts) · [Browser tests](tests/browser.py) · [Latest build](https://github.com/RahmatullohToirov/grantly-uz/actions/workflows/deploy.yml)

Grantly helps students compare scholarship requirements with their profiles, save opportunities and keep track of application deadlines. Each comparison shows which requirements matched, which need clarification and where the profile may fall short.

[![Grantly home page with a sample match available without signing in](docs/home.png)](https://grantly.uz/)

## University directory

Search by subject, university or country without creating an account. Select **With deadlines** to order scholarships by their closing date. **Add to calendar** downloads an all-day event with the official link. The exact closing time is set by the provider.

![Public directory with university filters, bookmarks and calendar downloads](docs/directory.png)

| Source | Selected pages | Information shown |
| --- | --- | --- |
| University of Southampton | [Postgraduate](https://www.southampton.ac.uk/study/fees-funding/postgraduate/scholarships) and [undergraduate](https://www.southampton.ac.uk/study/fees-funding/undergraduate/scholarships) | Study level and listed applicant group |
| University of Queensland | [First](https://scholarships.uq.edu.au/scholarships) and [second](https://scholarships.uq.edu.au/scholarships?page=1) results pages | Listings marked open, study area, focus and award value where published |
| Swansea University | [Research scholarships](https://www.swansea.ac.uk/postgraduate/scholarships/research/) | Research subject, applicant group and closing date |

The directory is a selected index. An award may apply to a future intake or have already closed. Check each university's page for availability and eligibility.

### Scheduled refresh

[GitHub Actions](.github/workflows/deploy.yml) schedules a daily check at **02:17 UTC** (07:17 in Tashkent). Pushes to main and manual runs also refresh the data. The [importer](scripts/universities.mjs) reads five configured pages, keeps only approved university links, combines duplicates and publishes a [JSON snapshot](https://grantly.uz/university-listings.json) with the tested build. The job needs no student credentials or paid scraping services. It makes no automated Git commits.

If one provider fails or returns an unrecognized page, the importer keeps that provider's last good snapshot with its original timestamp. The checked-in data is the fallback if the deployed snapshot is unavailable. Exact past dates disappear from results. Entries with missing dates link back to the provider. Each open tab checks for a fresh snapshot hourly.

Bookmarks for public listings stay in local browser storage. The **Universities** tab in the signed-in workspace displays that same directory. Account saves, application tracking and profile comparisons use the separate Supabase catalog.

## Student dashboard

The dashboard links upcoming deadlines to the relevant scholarship or application tracker. Students can open suggested awards, check profile completeness and review recent applications. This screenshot uses a fictional student and fictional awards.

![Student dashboard with suggestions, deadlines and application counts](docs/dashboard.png)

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
  Providers[University pages] --> Refresh[Scheduled importer]
  Refresh --> Snapshot[Public JSON snapshot]
  Snapshot --> Directory[Public search and Universities tab]
  Directory --> Device[Browser bookmarks and calendar files]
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
bash scripts/fonts.sh
npm test
npm run typecheck
npm run build
npm run dev
```

The font script requires curl and unzip. It fetches Gambetta and Satoshi from [Fontshare](https://www.fontshare.com/) for first-party use. The downloaded web fonts and their license files are excluded from Git. The app falls back to system fonts if you skip this step.

The bundled directory works offline. To replace your local snapshot from the configured university pages, run `node scripts/universities.mjs`. Review the changed JSON before committing it.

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
| [Directory importer](tests/universities.test.mjs) | Source restrictions, date parsing, duplicate awards and recovery from provider failure |
| [Matching](tests/match.test.mjs) | Boundary grades, missing profiles, age limits, ambiguous fields, degree names and ranking order |
| [Dates](tests/deadline.test.mjs) | Leap day, same-day deadlines, missing dates and the 30-day boundary |
| [Browser](tests/browser.py) | Public example at five viewport widths from 320 to 1360 pixels. Directory search, bookmarks, auth dialogs, dark mode, filtering, saved items, dashboard, profile and tracker at three widths |

Use `python tests/browser.py --capture` to regenerate the screenshots. Use `python tests/browser.py --live` to check signed-out search, local bookmarks and the public example on grantly.uz. The [GitHub Actions workflow](.github/workflows/deploy.yml) runs the unit, type, build and offline browser checks before publishing the built site from `main`.

## Limits and next steps

- Free-text requirements and documents still need human review. The app cannot infer all exceptions or predict an award.
- Grade checks assume a 4.0 scale. Other scales and broad categories such as STEM can require clarification.
- Age and deadline comparisons use the current UTC calendar date. Providers may use an earlier cutoff, local time or a different date for age eligibility.
- The tests verify behavior on controlled cases. Measuring real-world matching quality would require provider-verified examples and independent judgments.
