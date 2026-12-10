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

**2026-12-11 · Changed:** off stored on first install, never over a stored choice; refresh reminder in the popup. `background.js`, `popup.html` (D-034, D-035).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S23 | The fix: first install off, choice kept after restart |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S24 | The new hint |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S1, S2, S11, [§3](tests.md#3-naming-and-counter-edge-cases) E8 | On/off state and badge |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs (Chromium 1248, extension loaded unpacked):
- Install test: fresh install off (stored value, badge, box, right-click); on after restart; hint shown. **Pass.**
- Browser suite: **27 / 27 pass**. End-to-end download and analysis test: **pass**.

- [x] §1 Static checks
- [x] S1, S2, S11, S23 (restart part), S24, E8 (automated)
- [ ] S23 in your Chrome: Remove, then Load unpacked again
- [x] §4 Docs check
