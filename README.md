# Random Legends Web

Web client for [Random Legends API](https://github.com/GSDanii/random-legends-api): random League of
Legends builds, and a community that shares them.

**Status: under construction.** Champions, builds, accounts, favourites, posts, comments, a linked
Riot account and the pages of its matches and of the players in them work. There is no online demo
yet: that is what is missing to call it finished.

![Home page](docs/screenshots/home.jpg)

| Champion                                             | Random build                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------- |
| ![Champion page](docs/screenshots/champion.jpg)      | ![Champion with boots and items](docs/screenshots/random-build.jpg) |
| **Match**                                            | **Community**                                                       |
| ![Scoreboard of a match](docs/screenshots/match.jpg) | ![Posts with their builds](docs/screenshots/community.jpg)          |

<img src="docs/screenshots/match-mobile.jpg" alt="Scoreboard of a match on a phone" width="260">

The players and matches in these captures are invented.

| Page                                        | What it shows                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------- |
| `/`                                         | A random build, this week's free rotation and the latest posts            |
| `/random-build`                             | A champion with boots and five items, optionally of one type, to share    |
| `/champions`                                | Catalog with search by name, type filter and pages, all kept in the URL   |
| `/champions/:id`                            | Lore, tips, skins, level 1 stats, a comparison, favourite and its posts   |
| `/register`                                 | New account, signed in right away                                         |
| `/login`                                    | Sign in, then back to the page in `?next=` (only pages of this site)      |
| `/profile`                                  | Account data, favourites, and rank and matches of the linked Riot account |
| `/profile/matches/:matchId`                 | A match of the linked account, with everyone who played it, by team       |
| `/profile/matches/:matchId/players/:number` | Rank and latest matches of another player of that match                   |
| `/community`                                | Latest posts, loaded on demand, optionally of one champion                |
| `/community/:id`                            | A post with its build and comments; delete for author or administrator    |

The profile, its matches and writing (`/community/new`) ask to sign in first, and editing (`/community/:id/edit`) is only for the
author of the post.

Rank and matches come from Riot, so the API needs [a key](https://github.com/GSDanii/random-legends-api#riot-api-key).
Without one, only those parts say that they are not available. Riot does not publish the
matches of every mode, ARAM: Mayhem among them.

## Getting started

Requires Node 24.

```bash
npm ci
npm run dev
```

The app runs on http://localhost:5173 and proxies `/api` to `http://localhost:3000`. Set
`API_ORIGIN` to point it somewhere else.

### Docker

```bash
docker compose up --build --wait
```

Serves the production build with Nginx on http://localhost:8080. `/api` is forwarded to
`API_ORIGIN`, by default `http://host.docker.internal:3000`. Nginx resolves that name through DNS:
on Linux, where Docker does not provide `host.docker.internal`, set `API_ORIGIN` to an address the
container can resolve.

## Architecture

```text
src/
  app/              start-up, providers, routes, layout
  modules/<module>/ domain, infra, hooks, ui and i18n of one feature
  shared/           what more than one module needs
```

Dependencies go `ui -> hooks -> infra -> domain`. The UI never imports `infra`, `domain` imports no
framework, and `shared` knows nothing about `modules` or `app`. ESLint enforces these rules for any
module that is added.

## Decisions

- **No CORS.** Vite and Nginx forward `/api`, so the browser only sees one origin.
- **Errors are translated by `code`.** The text the API sends in `detail` is never shown.
- **Only reads are retried**, once, after a network error, a timeout or a 5xx.
- **Translation keys are typed**, so a missing one fails the type check.
- **Strict Content Security Policy**, a self-hosted font (Geist) and hand-drawn SVG icons, with no
  icon library.
- **One menu.** On a phone the same links become a bottom bar, without a copy of them in the page.
- **The random build lives in the query cache**, so it survives navigation and a reload draws another.
- **The stats chart is plain SVG** next to a table with the figures; no chart library.
- **Posts and comments are shown as text**, never as HTML, and links in them are not turned into links.
- **The build to publish is kept in memory**, so it survives signing in but not a reload, and it is
  dropped when the session closes or changes.
- **A new comment is shown right away**, even if older ones are still to be loaded.

## Session

The access and refresh tokens are kept in `localStorage`, so a session survives a reload and is shared
between tabs; if the browser blocks it, the session lives in memory. Any script running on the page
could read them: that XSS risk is accepted and mitigated with the strict Content Security Policy.

Tokens are renewed when the API rejects one, not by the clock. The API revokes the whole session if a
refresh token is used twice, so only one renewal runs at a time, within a tab and among tabs (with
`navigator.locks`). The rejected request is then repeated once. Signing out, in any tab, also drops the
cached data of the user.

## Scripts

| Script                | What it does                        |
| --------------------- | ----------------------------------- |
| `npm run dev`         | Development server                  |
| `npm run build`       | Type check and production build     |
| `npm run preview`     | Serves the production build         |
| `npm run typecheck`   | TypeScript                          |
| `npm run lint`        | ESLint (`lint:fix` to fix)          |
| `npm run format`      | Prettier (`format:check` to verify) |
| `npm test`            | Vitest, Testing Library and MSW     |
| `npm run e2e:up`      | Builds and starts the e2e stack     |
| `npm run e2e:down`    | Removes it, with its data           |
| `npm run test:e2e`    | Playwright against the e2e stack    |
| `npm run screenshots` | Rewrites the captures of this page  |

## Tests

`npm test` runs the unit tests: what the user sees, with Testing Library and the network faked by MSW.

The end-to-end tests run in the installed Google Chrome (no browser is downloaded) against the real
web image, the real API, PostgreSQL and the champion catalog of Data Dragon. They need Docker and
access to the internet.

```bash
npm run e2e:up     # http://127.0.0.1:8090
npm run test:e2e
npm run e2e:down
```

The API image is built from its `dev` branch on GitHub. Set `API_CONTEXT` to the folder of a local
copy to build that instead:

```bash
API_CONTEXT=/path/to/random-legends-api npm run e2e:up
```

The stack is the Compose project `random-legends-e2e`. Its database lives in memory, its credentials
are throwaway values written in [`e2e/compose.yaml`](e2e/compose.yaml) and no `.env` file is used.

**Riot is fake.** [`e2e/riot-stub.mjs`](e2e/riot-stub.mjs) answers the account, rank, match list,
match and champion rotation requests of the API with invented players and matches. No real key or
player is involved, so the tests do not notice a change in Riot's answers.

`npm run screenshots` rewrites `docs/screenshots`. Run it on a freshly started stack, so that only its
own posts show up.

## Accessibility

The end-to-end tests run [axe](https://github.com/dequelabs/axe-core) on every route, signed in and
out, at 1280 and 375 px, with its rules for WCAG 2.0, 2.1 and 2.2 levels A and AA, also with form
errors, a delete confirmation and the pages of what is not found. Other tests sign in and publish with
the keyboard alone, look for sideways scrolling on a phone and check that the bottom bar does not
cover the focused element.

This is not a claim of conformance: automated rules cover only part of WCAG, they cannot judge the
contrast of text over artwork, and no screen reader testing is included.

## Legal

Random Legends is not endorsed by Riot Games and does not reflect the views or opinions of Riot
Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and
all associated properties are trademarks or registered trademarks of Riot Games, Inc.
