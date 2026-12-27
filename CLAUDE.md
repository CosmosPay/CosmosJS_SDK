# @cosmosapp/pay_sdk — working agreement

Hand-written TypeScript SDK for the Cosmos Pay Payments API, built with tsup and published
to npm. `main` is the release branch (every push to it may publish); `dev` is where work lands.

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` | `tsup` — three entries, ESM (`.js`) + CJS (`.cjs`) + `.d.ts`/`.d.cts`, sourcemaps, into `dist/` |
| `npm run typecheck` | `tsc --noEmit` over `src/` |
| `npm test` | `pretest` runs the build first, then `node --test` over the listed files |
| `npm run openapi:sync` | copies the server spec into `openapi/openapi.json` (from `OPENAPI_SRC`, else `../comos-pay-community-server/openapi/openapi.json`) |
| `npm run openapi:check` | exits 1 when that copy is stale; **skips with a warning when no source is reachable** |
| `npm run llms` | regenerates `llms/llms-full.txt` from `llms/NN-*.md` |
| `npm run changelog` | `git-cliff@2 -o CHANGELOG.md` using `cliff.toml` |

- **Tests import `dist/`, not `src/`.** That is why `pretest` builds; running `node --test`
  directly tests whatever stale build is lying around.
- **`test` and `test:watch` name every test file explicitly.** A new `test/*.test.mjs` runs
  nowhere — not locally, not in CI — until it is added to BOTH scripts. `test/helpers.mjs`
  is shared fixtures, not a suite.
- **`llms/llms-full.txt` is generated and nothing in CI regenerates it.** Edit the
  `llms/NN-*.md` files and run `npm run llms`, or the published concatenation goes stale.

## Entry points and layout

`tsup.config.ts` builds `src/index.ts`, `src/web/index.ts`, `src/swk/index.ts` and
`src/wallets/index.ts`, exported as `.`, `./web`, `./swk` and `./wallets`. They are separate so
each audience pulls in only its own code.

- **`.`** — the server SDK. `src/client/Client.ts` owns a `src/rest/REST.ts` and one manager
  per API area in `src/managers/` (all extend `BaseManager.ts`); responses become classes in
  `src/structures/`. Errors in `src/errors/`, webhook signing in `src/util/Webhooks.ts`,
  shared types in `src/types/`, typed assets/wallets/addresses in `src/common/`.
- **`./web`** — the browser client (`src/web/WebClient.ts`): detects the user's Stellar wallet
  (`src/web/WalletRegistry.ts`, `src/web/adapters/`), turns a SEP-7 intent into a signable
  transaction, signs and optionally submits.
- **`./wallets`** - every wallet in the browser across ecosystems, one shape each
  (`src/wallets/`): Stellar through `defaultAdapters()`, the providers wallets inject
  (`stellar-injected.ts`: Hana, Klever, OneKey, Bitget, Cactus Link, D'CENT, Scopuly, each in
  its own call shape) and an optional Stellar Wallets Kit (`stellar.ts`, v1 instance or v2
  static class; the kit itself is never a dependency: its hard deps carry audit advisories), EVM through EIP-6963 with a `window.ethereum` fallback (`evm.ts`),
  Solana through the Wallet Standard events (`solana.ts`). No wallet library is imported: each
  protocol is spoken directly, so the entry adds no dependency. EVM wallets can only
  `eth_sendTransaction` (no signed transaction comes back), so their `sendTransaction` answers a
  hash. Node 18 has no global `CustomEvent`: the module and `test/wallets.test.mjs` build events
  with `Object.assign(new Event(type), { detail })` where needed.
- **`./swk`** — `CosmosWalletModule` for Stellar Wallets Kit (`src/swk/CosmosWalletModule.ts`).
  It does not import the kit itself, so offering the wallet costs nothing to anyone who skips it.

Imports inside `src/` use the `@/` alias (`tsconfig.json` `paths`); there are no relative ones.

## `@stellar/stellar-sdk` is an optional peer and must stay external

It is a `peerDependency` marked optional and listed in tsup's `external`. `src/web/stellar.ts`
lazy-imports it with a specifier assembled at runtime (or takes an injected one via
`new WebClient({ stellarSdk })`). Bundling it, or importing it statically, would force the
Stellar SDK on every server user who never touches `./web`.

## TypeScript is held at 6.x

tsup's `dts: true` calls the programmatic compiler API (`ts.parseJsonConfigFileContent`), which
TypeScript 7, the native port, does not have, so with 7 the build stops before it writes a
`.d.ts`. The `@typescript/typescript6` bridge is not enough: tsup 9 imports `typescript` itself.
`test/openapi.test.mjs` parses the managers with that API too. `.github/dependabot.yml` ignores
`typescript` majors for this reason; drop the rule once tsup runs on 7.

The sources already pass `tsc --noEmit` on 7.1. Keep it that way: no `baseUrl` (6 deprecates it,
7 removed it), and `paths` written as explicit `./` paths.

## The OpenAPI contract is the server's, verbatim

`openapi/openapi.json` is the community server's generated spec, copied with no transform —
never edit it by hand, and never source it from the developer platform's docs copy (that one
rewrites auth for presentation). `test/openapi.test.mjs` statically reads every
`this.rest.<verb>()` / `this.api().<verb>()` call in `src/` and fails when:

- the SDK calls a method + path the spec does not serve (a renamed route would otherwise
  compile, ship, and 404 for every integrator);
- the spec serves an operation the SDK neither calls nor lists, with a reason, in
  `openapi/unsupported.json`;
- an entry in `unsupported.json` is now implemented, or no longer served.

A new server route is therefore a decision: wrap it, or add it to `unsupported.json` with why.
CI's `openapi` job runs `openapi:check` against the server repo's `main` (for `main`) or `dev`
(for everything else). Locally, `openapi:check` passing with no source configured proves nothing.

## Releasing

`.github/workflows/release.yml` runs on every push to `main`. `scripts/release-version.mjs`
derives the version from Conventional Commits since the last release tag: `!`/`BREAKING CHANGE`
major, `feat` minor, `fix`/`perf`/`refactor`/`revert` patch, and anything else (chore, docs,
ci, style, test, build) **no release at all** — so Dependabot's `chore`-prefixed bumps never
publish on their own, despite the comment in `.github/dependabot.yml` saying they patch. It then
typechecks, tests, builds, runs `npm audit --omit=dev --audit-level=low`, regenerates
`CHANGELOG.md` and the release notes with git-cliff, commits, publishes with
`npm publish --provenance`, tags `vX.Y.Z` and creates the GitHub Release.

- **Never bump the version by hand** unless you mean to force that exact version (it must be
  higher than everything on npm). The script also rewrites `version` in
  `src/util/Constants.ts`, and `test/client.test.mjs` asserts `Client.version` equals
  `package.json` — a bump in one place only fails the suite.
- **Commit messages decide the release.** `cliff.toml` filters unconventional commits out of
  the changelog, so a commit without a Conventional prefix ships but is never mentioned.
- `CHANGELOG.md` is generated; do not hand-edit it.

CI (`.github/workflows/ci.yml`) runs the tests on Node 18, 20 and 22 — the package declares
`node >=18`, so no Node 20+ only API (e.g. `import.meta.dirname`) in `src/` or `test/`. The
build tools are a different matter: tsup 9 only runs on Node >= 20.19, so each CI job installs,
typechecks and builds on Node 22 and then runs `npm test --ignore-scripts` (no `pretest`
rebuild) on the matrix version. Do not "fix" a Node 18 build failure by pinning tsup back or
by raising `engines`: what must work on 18 is `dist/`, not the bundler. The release job builds
on Node 20.x for the same reason.
