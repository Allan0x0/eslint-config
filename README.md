# @allan/eslint-config

Shared ESLint flat config (ESLint 9 and 10). It turns the mechanical review comments into lint errors, so an agent gets told to fix the root cause instead of being told twice in review.

| Rule | Where | What it stops | The fix it asks for |
| --- | --- | --- | --- |
| `functional/no-throw-statements` | source, except edge files | `throw` in domain code | Return a `neverthrow` Result |
| `no-restricted-properties` | source, not tests | `._unsafeUnwrap()`, `._unsafeUnwrapErr()` | Handle both cases with `.match()`, `.map()`/`.mapErr()`, `.andThen()`, or return the Result |
| `no-warning-comments` | all files | `todo`, `fixme`, `hack`, `xxx`, `workaround`, `for now`, `quick fix`, `temporary` | Fix it now or open an issue; don't leave a justification comment |
| `@eslint-community/eslint-comments/require-description` | all files | `eslint-disable` with no reason | Add `-- reason` after the directive |
| `@eslint-community/eslint-comments/no-unlimited-disable` | all files | bare `/* eslint-disable */` | Name the rules you disable |
| `vitest/no-disabled-tests`, `vitest/no-focused-tests` | Vitest tests | `.skip`, `.only`, `xit`, `fit` | Fix or delete the test |
| `playwright/no-skipped-test`, `playwright/no-focused-test` | Playwright specs | `test.skip`, `test.fixme`, `test.only` (unconditional) | Fix or delete the test |
| `allan/require-skip-reason` | tests | `test.skip(cond, …)`, `test.fixme(cond, …)`, `it.skipIf(cond)` with no adjacent reason comment | Fix the test so it can always run, or keep the skip and write a comment that names the real constraint |
| `playwright/no-wait-for-timeout` | Playwright specs | `page.waitForTimeout()` | Wait for a locator, response or event |
| `no-restricted-syntax` | tests and test runner configs | `retry` / `retries` keys other than literal `0` | Fix the flake's root cause (missing await, race, shared state, real timers or network) and delete the retry |
| `no-console` | all source files | `console.log` and other console methods | Remove the log, or use the project's logger |
| `@typescript-eslint/consistent-type-assertions` | TypeScript files | angle-bracket assertions (`<T>value`) | Write `value as T` |
| `@typescript-eslint/no-explicit-any` | TypeScript files | the `any` type | Use a precise type, `unknown`, or a generic |
| `@typescript-eslint/switch-exhaustiveness-check` | TypeScript files (needs type information) | a `switch` over a union or enum that misses a case and has no `default` | Handle every case, or add a `default` |

`no-warning-comments` and the plugin rules print their own messages. The custom messages (`_unsafeUnwrap`, retries, conditional skips) name the root-cause fix.

## Presets

| Export | Contents |
| --- | --- |
| default | `base` + `testHygiene` |
| `base` | throw ban, unwrap ban, warning comments, eslint-disable hygiene, `no-console`, `consistent-type-assertions`, `no-explicit-any`, `switch-exhaustiveness-check` |
| `testHygiene` | test-file rules only: no skipped, focused, sleeping or retried tests; literal `retries: 0` is allowed; a conditional skip needs a reason comment |

Globs are named exports too: `edgeFileGlobs`, `testFileGlobs`, `playwrightFileGlobs`, `testConfigGlobs`.

## Adopt

1. Install:

   ```sh
   pnpm add -D github:Allan0x0/eslint-config
   ```

2. Spread into `eslint.config.js`:

   ```js
   import allan from "@allan/eslint-config";
   export default [...allan];
   ```

   Only the test rules (for a repo not ready for the full set):

   ```js
   import { testHygiene } from "@allan/eslint-config";
   export default [...yourConfig, ...testHygiene];
   ```

3. Baseline existing violations:

   ```sh
   pnpm exec eslint . --suppress-all
   ```

4. Commit the baseline:

   ```sh
   git add eslint-suppressions.json && git commit -m "Adopt @allan/eslint-config"
   ```

Note: `testHygiene` sets `no-restricted-syntax` on test files. If your own config also sets `no-restricted-syntax` for those files, the later block wins; merge the selectors into one list.

## Update

```sh
pnpm update @allan/eslint-config
```

After an update, re-run `pnpm exec eslint . --suppress-all` only for rules that are new in that version, and commit the baseline. Clean up the baseline over time instead of growing it.

## Extend the edge files

```js
import allan, { edgeFileGlobs } from "@allan/eslint-config";

export default [
  ...allan,
  {
    files: [...edgeFileGlobs, "server/trpc/**"],
    rules: { "functional/no-throw-statements": "off" },
  },
];
```

## Check

```sh
pnpm test
```

Lints `fixtures/` with the full config and then with `testHygiene` alone. Each run compares every finding (file, line, rule) against the expected list in `check.js` and fails on anything missing or extra, or on a custom message that doesn't name the fix. One fixture per rule; `fixtures/app/routes/home.ts` and `fixtures/test/unwrap-allowed.test.ts` must lint clean. CI runs it on ESLint 9 and 10.

`@typescript-eslint/switch-exhaustiveness-check` needs TypeScript type information. The config turns on `parserOptions.projectService`, which looks for a `tsconfig.json` from each linted file (the same way an editor does). Consuming repos need a tsconfig that includes those files, or the rule will not be able to run.

## Changelog

- 1.2.0: `no-console`, `@typescript-eslint/consistent-type-assertions`, `@typescript-eslint/no-explicit-any`, and `@typescript-eslint/switch-exhaustiveness-check` (typed; needs a tsconfig) are errors in `base`.
- 1.1.2: `retries: 0` / `retry: 0` are allowed; non-zero values and expressions such as `process.env.CI ? 2 : 0` are still flagged. Conditional `test.skip(cond, …)` / `test.fixme(cond, …)` / `it.skipIf(cond)` are allowed only with an adjacent comment that says why. Plain `test.skip()` stays banned.
- 1.1.1: `playwright/no-skipped-test` also bans `test.fixme`.
- 1.1.0: test hygiene preset (Vitest, Playwright, retries), `_unsafeUnwrap` ban, warning-comment ban, eslint-disable descriptions; `base` and `testHygiene` exports; per-rule fixtures; CI on ESLint 9 and 10.
- 1.0.0: `functional/no-throw-statements` with edge-file override.
