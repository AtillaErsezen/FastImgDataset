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

**2026-12-10 · Added:** `analyze_dataset.py`, per-class image counts and distribution (D-021).

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s), including `python3 -m unittest -v test_analyze_dataset` | Every push; covers the new script |
| [§4 Docs check](tests.md#4-docs-check) | README, Decisions and logs changed |

- [x] §1 Static checks (2 unit tests pass)
- [x] §4 Docs check
