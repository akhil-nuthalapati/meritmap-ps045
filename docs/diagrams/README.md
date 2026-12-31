# MeritMap UML component diagram

[Open the full-size diagram](meritmap-uml.svg) · [Live application](https://akhil-nuthalapati.github.io/meritmap-ps045/) · [Application source](../../src)

![MeritMap components, dependencies and storage](meritmap-uml.svg)

## How to read the diagram

Each dashed arrow points from a component to something it uses. GitHub Pages delivers the static site to the browser.

- **Matching and planning.** The finder runs [evaluate and checklist](../../src/matcher.js) on a bundled snapshot of 39 tracks. It explains criteria, consolidates documents and creates preparation dates. The directory separately reads the public catalogue through Supabase REST.
- **Authentication.** Google and GitHub handle provider sign-in through Supabase Auth. The browser exchanges the returning code using PKCE. Supabase sends email verification and password recovery messages through SMTP.
- **Authorization.** A student may have one saved profile. PostgreSQL checks the authenticated user ID when reading or changing it. The [migrations](../../supabase/migrations) define the tables, grants and row-level security policies. Guest matching runs in the browser.

The snapshot and live catalogue must be refreshed together when scholarship rules change.
