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

Two changes, not yet pushed:

1. **2026-12-10 · Fixed:** counter updates run one at a time, so fast clicks get different numbers; right-click takes the image under the cursor, so text near images keeps the normal menu. `background.js`, `content.js` (D-023, D-024).
2. **2026-12-10 · Added:** **Analyze Dataset** button and analysis page. `popup.html`, `popup.js`, `analyze.html`, `analyze.js` (D-025).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S1–S17 | Right-click handling, counter code and the popup changed |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S18 | The new analysis page |
| [§3](tests.md#3-naming-and-counter-edge-cases) E1, E2, E5, E6, E8, E9 | Naming and counter edge cases |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs (Playwright, Chromium 1248, extension loaded unpacked, local test pages): **21 / 21 pass**, and the analysis page test passes.

- [x] §1 Static checks
- [x] S1–S16, E1, E2, E5, E6, E8, E9 (automated), plus an overlay case standing in for S17
- [x] S18 with a stand-in folder (automated)
- [ ] S15, S17 on real Google Images, and S18 with the real folder picker, in your Chrome
- [x] §4 Docs check
