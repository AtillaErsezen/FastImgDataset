# Related tests

The tests from [tests.md](tests.md) that cover **the change being worked on now**. Run every one of them before each push.

## How to maintain

1. When you start a change, replace the **Current change** section below: say what changed, then list the tests from `tests.md` that cover it (section numbers and case IDs, e.g. §2 S3–S5, §3 E1–E2).
2. Pick them with the "When you changed…" table at the top of `tests.md`. Add any case that touches the code you edited, even if the table doesn't list it.
3. Before pushing, run them all and tick the boxes. Don't push with an unticked box; if a test can't be run, write why next to it.
4. If the change needs a check that `tests.md` doesn't have, add it to `tests.md` first, then list it here.

---

## Current change

**2026-12-10 · Docs:** renamed this file from `related-tests.md` to `related tests.md` and updated the links in `tests.md` and `Decisions.md`. No code changed.

| Test | Why |
|---|---|
| [§1 Static checks](tests.md#1-static-checks-10-s) | Every push |
| [§4 Docs check](tests.md#4-docs-check) | Docs-only change |

- [x] §1 Static checks
- [x] §4 Docs check
