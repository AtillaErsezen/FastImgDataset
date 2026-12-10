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

**2026-12-10 · Fixed / Changed:** accuracy pass for the product goal. Safe class names, extensions from the URL path or data type, class from the URL first, unloaded placeholders skipped; analysis counts only real, distinct images and reports duplicates, broken files and shared images. `background.js`, `content.js`, `analyze_dataset.py`, `analyze.js`, `analyze.html` (D-026 to D-030).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s), including `test_analyze_dataset` | Every push; analysis rules changed |
| [§2](tests.md#2-smoke-test-in-chrome-5-min) S1–S21 | Right-click, naming and analysis all changed |
| [§3](tests.md#3-naming-and-counter-edge-cases) E1–E10 | Names, extensions and counters |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

Automated runs (Playwright, Chromium 1248, extension loaded unpacked, local test pages):
- Browser suite: **27 / 27 pass**. The previous commit fails 6 of them (E4, E6, E7, E10, S19, S21).
- Analysis page vs `analyze_dataset.py` on the shared fixture: every line identical.
- Python: 3 / 3 unit tests; 16 name/extension helper cases.

- [x] §1 Static checks
- [x] S1–S16, S19–S21, E1, E2, E4–E10 (automated), plus an overlay case standing in for S17
- [x] S18 with a stand-in folder (automated)
- [ ] S15, S17 on real Google Images, S18 with the real folder picker, and E3, in your Chrome
- [x] §4 Docs check
