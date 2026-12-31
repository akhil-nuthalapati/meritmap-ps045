# MeritMap

**Scholarship Discovery Agent · PS045 · Team Blitz (VC006)**  
SPIRIT 2027 · ANITS CSD · Education & Learning

[Launch MeritMap](https://akhil-nuthalapati.github.io/meritmap-ps045/) · [Try the finder](https://akhil-nuthalapati.github.io/meritmap-ps045/finder.html#discover) · [Browse all 39 tracks](https://akhil-nuthalapati.github.io/meritmap-ps045/catalogue.html)

Students often have to reconcile academic cutoffs, income bands and document requirements across several portals. MeritMap checks a student profile against published criteria, explains each result and builds a shared document checklist and deadline calendar.

[View the UML component diagram](docs/diagrams/README.md)

## A 90-second jury walkthrough

1. **Start as a guest.** Let the envelope open or skip the film. Choose **Already a user?** and **Continue as guest**. Use the sample profile.
2. **Test a boundary.** Set the score to 59.99 and inspect the undergraduate Tata Capital Pankh track. Change it to 60. The score now meets the threshold. The separate deadline label tells you whether the reported window has passed.
3. **Inspect uncertainty.** Open AICTE Pragati. The institution and lateral-entry conditions require confirmation. Read the criterion breakdown and follow the provider link.
4. **Build a plan.** Bookmark two eligible or review tracks with upcoming dates, open **My plan** and tick a shared document. Export the calendar and inspect **Agent activity** for the matching and planning steps.

## How a decision is made

```mermaid
flowchart LR
  A[Sample or signed-in profile] --> B[Eligibility checks]
  C[39-track snapshot] --> B
  B --> D[Reasons and manual checks]
  D --> E[Selected scholarships]
  E --> F[Document checklist]
  E --> G[Calendar export]
  H[Supabase Auth] --> I[Owner-only profile]
  I --> A
  J[Supabase catalogue] --> K[Searchable directory]
```

The browser coordinates two deterministic tools in [matcher.js](src/matcher.js). A failed requirement takes priority. Missing evidence, a band that crosses an income ceiling or a manual condition produces **Review** when no check fails. **Eligible** means the recorded checks pass. The planner groups shared documents, excludes closed or ineligible tracks and suggests preparation dates 14 and 3 days before known deadlines. Profile edits run locally without a model API.

## Data and limitations

The [31 December 2026 snapshot](data/awards.json) contains 39 Indian scholarship tracks. The supplied dataset labels 9 official, 23 secondary, 4 conflicting and 3 outdated. A track can represent one branch of a wider scheme. Each record retains the supplied sources, verification status, amount, document basis and deadline notes.

The directory reads Supabase. The matcher bundles the snapshot at build time. Refresh both when criteria change. Confirm deadlines, document requirements and application availability with the provider. Some links lead to the provider homepage. MeritMap does not submit applications.

## Run locally

Use Node.js 22.12 or later, npm and Python 3. From the repository root run

```sh
npm ci
npm run check
python -m http.server 3000 --bind 127.0.0.1
```

Open [localhost:3000](http://localhost:3000/). The committed Pages build also runs directly from the static server. In a second terminal run

```sh
npx playwright install chromium
npm run test:browser
```

The Node tests cover the dataset, score boundaries, concessions, dates and planning. Chromium tests cover intro playback, guest navigation, profile editing, manual checks, bookmarks, mobile swipes and reduced motion. OAuth consent and real email delivery require separate account tests.

## Repository map

| Location | Responsibility |
| --- | --- |
| [src](src/) | JavaScript source for matching, interface, authentication and animation |
| [data](data/) | Scholarship snapshot and references |
| [supabase/migrations](supabase/migrations/) | PostgreSQL schema, constraints, grants and row-level policies |
| [tests](tests/) | Node and Playwright tests |
| [assets](assets/) | Styles, fonts, videos, posters, icons, licenses and generated scripts |
| Root HTML | Welcome, student profile, finder, directory and privacy entry points for GitHub Pages |

## Database and authentication

To use your own Supabase project, apply the migration files in filename order in the SQL editor. Run `node supabase/seed.mjs` and execute the resulting `supabase/seed.sql` in that project. The seed upserts the 39 public records by ID.

- Supabase manages authentication in `auth.users`. Each optional `meritmap_profiles` row belongs to one user. Row-level policies check ownership for reads and writes. Account deletion cascades to the profile.
- Guests and signed-in users can read `meritmap_scholarships`. Catalogue writes require privileged administration. Bookmarks and checklist progress last for the current page session.
- Configure Google, GitHub and email in Supabase Auth. Set provider callbacks to the project's Auth callback and allow the exact local and deployed return URLs. Update the origin check in [identity.js](src/identity.js) for a fork.
- [public-config.js](src/public-config.js) contains only the browser-facing project URL and Supabase publishable key. Use your project's public values there. Keep provider secrets, service-role keys and SMTP credentials in the provider dashboards.

## Build and deployment

The UI uses HTML, CSS, JavaScript modules and Lucide. esbuild produces the browser bundles in `assets/scripts`. Run `npm run check` after source changes and commit the generated scripts with the source. GitHub Pages serves the root of `main`. The opening film plays automatically when motion and data preferences permit it. The scholarship walkthrough uses one gesture per chapter.

## Credits

Team Blitz curated the project experience for PS045 using Codex-assisted implementation and testing, Gemini illustrations and Higgsfield animation. Scholarship names and provider marks belong to their respective owners. See [asset licenses](assets/licenses/) and the [privacy notice](https://akhil-nuthalapati.github.io/meritmap-ps045/privacy.html).

Student avatars use [Adventurer by Lisa Wischofsky](https://www.dicebear.com/styles/adventurer/) via DiceBear under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The generated SVG variants use custom hair and background options with a CSS-compatible browser animation.

