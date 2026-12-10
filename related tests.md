# Related tests

The tests from [tests.md](tests.md) that cover **the change being worked on now**. Run every one of them before each push.

## How to maintain

**Every fix you make becomes a test in this file.** When you fix a bug, add a test case for it here under **Current change**, and add the same case to [tests.md](tests.md) so it stays in the full suite.

1. When you start a change, replace the **Current change** section below: say what changed, then list the tests from `tests.md` that cover it (section numbers and case IDs, e.g. §2 S3–S5, §3 E1–E2).
2. Pick them with the "When you changed…" table at the top of `tests.md`. Add any case that touches the code you edited, even if the table doesn't list it.
3. Before pushing, run them all and tick the boxes. Don't push with an unticked box; if a test can't be run, write why next to it.
4. If the change needs a check that `tests.md` doesn't have, add it to `tests.md` first, then list it here.

---

## Current change

**2026-12-10 · Fixed:** a cancelled or failed download gives its number back, so the next image reuses it. `background.js` (D-022).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S16 | The fix: cancel → next image reuses the number |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S3, S4, S5, S10 | Counter and naming code changed |
| [§3](tests.md#3-naming-and-counter-edge-cases) E5, E9 | Rapid clicks and out-of-order cancels |
| [§4 Docs check](tests.md#4-docs-check) | Decisions and logs changed |

- [x] §1 Static checks
- [x] S16, S3 (automated: Playwright run in Chromium)
- [ ] S4, S5, S10, E5, E9 in real Chrome
- [x] §4 Docs check
