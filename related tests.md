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

**2026-12-11 · Changed / Fixed:** analysis page reads the download folder itself (no picker); popup has no Save button and confirms each change; error-page downloads are deleted. `analyze.html`, `analyze.js`, `popup.html`, `popup.js`, `background.js` (D-031 to D-033).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S2, S11, S13, S14 | Popup saving and messages changed |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S18 | Analysis page rewritten |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S16, S22 | Download completion handling changed |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S1–S21, [§3](tests.md#3-naming-and-counter-edge-cases) E1–E10 | Regression: `background.js` changed |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs (Chromium 1248, extension loaded unpacked):
- Browser suite (Playwright, local test pages): **27 / 27 pass**.
- End to end with a real download folder: page lines equal `analyze_dataset.py`; error page removed and its number reused; Refresh; file-access message; popup messages. **Pass.**
- Python: 3 / 3 unit tests.

- [x] §1 Static checks
- [x] S1–S16, S18–S22, E1, E2, E4–E10 (automated), plus an overlay case standing in for S17
- [ ] In your Chrome: S15, S17 on real Google Images, S18 on your real download folder, E3
- [x] §4 Docs check
