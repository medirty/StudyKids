# Phase 0: Foundation Docs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce the five documents that govern all later work: PRD, feature checklist, CLAUDE.md rules, vibe-coding prompts, and the GitHub revert guide.

**Architecture:** Every document is derived from the approved design, so nothing new is decided here. The PRD is the source of truth. `FITUR.md` and `CLAUDE.md` are short views of it, and `PROMPTS.md` and `REVERT.md` reference those files by exact path.

**Tech Stack:** Markdown only. Verification by `grep`, `wc`, and a path-existence loop in bash.

**Spec:** `docs/superpowers/specs/2026-12-12-studykids-full-version-design.md` (also read `docs/Ideas.md`, `docs/Rules_Claude App Vibe Coding.md`, `docs/Repo_Pilihan.md`, `docs/karpathy-guidelines.md`).

**Out of scope (own plans later):** mockups and logo, local PHP/MySQL setup, `npm install` baseline, any product code.

## Global Constraints

- Language of all documents: Indonesian prose, English for code, file names, and product copy. The app itself is full English.
- Writing for a non-programmer owner (Bimo): short sentences, no unexplained jargon, exact commands he can copy.
- Price: Rp49.900/month for the first 100 paying accounts, Rp99.900/month after; early bird lost after a 3-month break; account max 4 children; child data = name and grade only.
- Phase order: 1 Math grades 1-6, 2 Global Perspectives + Art & Design, 3 accounts/progress/reports, 4 Midtrans/subscription, 5 five remaining subjects, 6 admin + marketing agent.
- No phase starts before the previous one has: all tests green, clean build, checked on phone and iPad, and Bimo's approval.
- Stack: Vite + TypeScript strict + Tailwind v4 (existing), PHP 8 + MySQL backend, hosting chosen after the demo is ready (IDwebhost or Hostinger, cPanel), full English, device voice only.
- `CLAUDE.md` stays under 120 lines (it is read every session and costs tokens).
- Commit messages end with the attribution line from the session reminder.

## Review Focus

- PRD and design disagree on a number or rule (price, 12-month retention, 3-month early-bird lapse, 4 children). Expect: every value identical in both.
- `FITUR.md` contains an item with no PRD section, or a PRD feature missing from `FITUR.md`. Expect: one-to-one.
- A prompt in `PROMPTS.md` names a file or command that does not exist. Expect: every path resolves.
- `REVERT.md` suggests a command that destroys unpushed work without a warning. Expect: safe command first, destructive one clearly marked and last.
- `CLAUDE.md` rules push Opus for everything, exhausting the Pro quota. Expect: Sonnet is the default and Opus is limited to the listed cases.

---

### Task 1: PRD

**Files:**
- Create: `docs/PRD.md`

**Interfaces:**
- Consumes: the design doc sections 2-8, `Ideas.md`, `Rules_Claude App Vibe Coding.md`.
- Produces: stable section ids `## 1` to `## 14` that other documents cite as "PRD §n".

- [ ] **Step 1: Create `docs/PRD.md` with exactly these sections**, each filled from the spec (copy values verbatim, do not invent): 1 Summary and goals, 2 Non-goals and anti-goals, 3 Users and journeys (demo visitor, parent, child, admin), 4 Features per phase (numbered ids `F-1.1`, `F-3.2` ... that `FITUR.md` reuses), 5 Pricing and subscription rules (including early-bird transaction rule), 6 Data and retention (tables at name level: `users`, `children(name, grade)`, `progress_rounds`, `subscriptions`, `payments`, `feedback`, `events`, `settings`, `marketing_drafts`), 7 Architecture and folder structure (existing `src/` plus new `api/` PHP and `admin/`), 8 UI/UX rules (equal-sized boxes, short text, light animation, polish not redesign, mobile first, responsive large to small), 9 Performance budget (state concrete limits: first load JS gzipped and time to interactive on mid phone, chosen by the author and marked as a proposal), 10 Testing and quality gates, 11 Phase roadmap with exit criteria per phase, 12 Rules for Claude (model choice Opus vs Sonnet, token saving, forbidden actions, obey PRD, no scope creep), 13 Change procedures (PRD change, new feature, new repo, revert pointer to `docs/REVERT.md`), 14 Open items (hosting, Midtrans registration, WhatsApp provider, logo, character, platform API approvals).
- [ ] **Step 2: In §12 write the model rule as a table**: Sonnet default for toy content, UI, tests, docs, routine fixes; Opus only for architecture, database schema, payment and webhook logic, security review, hard debugging after two failed Sonnet attempts. Add token rules: `/clear` between phases, read only needed files, no subagent fan-out unless asked, security-audit skill only on Bimo's explicit request with a limited scope.
- [ ] **Step 3: Verify** — Run: `grep -c "^## " docs/PRD.md` — Expected: `14`. Run: `grep -n "49.900\|99.900\|12 bulan\|3 bulan\|maksimal 4" docs/PRD.md` — Expected: each value appears and matches the design doc.
- [ ] **Step 4: Commit** — `git add docs/PRD.md && git commit -m "docs: add PRD"`.

### Task 2: Feature checklist

**Files:**
- Create: `docs/FITUR.md`

**Interfaces:**
- Consumes: feature ids `F-x.y` from `docs/PRD.md` §4.
- Produces: one line per feature in the form `- [ ] F-1.1 Short name`; a section `## Tambahan (tulis di sini)` where Bimo adds new items.

- [ ] **Step 1: Create `docs/FITUR.md`** with a three-line header (how to read it, `[x]` = done, `[ ]` = not yet), one `##` heading per phase 1-6, one checkbox line per PRD feature (name only, no explanation), pre-ticking items that already exist in the prototype (22 toys, read-aloud, confetti, PWA install). Add the empty `## Tambahan (tulis di sini)` section last.
- [ ] **Step 2: Verify** — Run: `diff <(grep -o "F-[0-9]\.[0-9]*" docs/PRD.md | sort -u) <(grep -o "F-[0-9]\.[0-9]*" docs/FITUR.md | sort -u)` — Expected: no output (one-to-one).
- [ ] **Step 3: Commit** — `git add docs/FITUR.md && git commit -m "docs: add feature checklist"`.

### Task 3: CLAUDE.md

**Files:**
- Create: `CLAUDE.md` (project root)

**Interfaces:**
- Consumes: PRD §8, §10, §12, §13; `docs/karpathy-guidelines.md`.
- Produces: the always-loaded rules. Points to `docs/PRD.md`, `docs/FITUR.md`, `docs/PROMPTS.md`, `docs/REVERT.md`.

- [ ] **Step 1: Create `CLAUDE.md`** (under 120 lines) with: one-paragraph project summary; "read first" list (`docs/PRD.md`, `docs/FITUR.md`); the four Karpathy principles condensed to about 10 lines (think before coding, simplicity first, surgical changes, goal-driven with tests); the phase gate; the Opus vs Sonnet table from PRD §12; token-saving rules; forbidden list (no work outside the current phase, no new dependencies without asking, no deleting tests, no committing secrets or `.env`, no auto-merge unless all checks pass and Bimo allowed it); UI rules from PRD §8; "when PRD changes / new feature / new repo / revert" one line each pointing to PRD §13 and `docs/REVERT.md`.
- [ ] **Step 2: Verify** — Run: `wc -l CLAUDE.md` — Expected: under 120. Run: `grep -c "docs/PRD.md\|docs/FITUR.md\|docs/REVERT.md" CLAUDE.md` — Expected: at least 3.
- [ ] **Step 3: Commit** — `git add CLAUDE.md && git commit -m "docs: add CLAUDE.md project rules"`.

### Task 4: Vibe-coding prompts

**Files:**
- Create: `docs/PROMPTS.md`

**Interfaces:**
- Consumes: paths from Tasks 1-3 and 5.
- Produces: copy-paste prompts, each in its own fenced block under a heading: Mulai proyek, Lanjut besok, Tutup hari, Mulai fase baru, Tambah fitur, PRD berubah, Tambah repo baru, Ada bug, Kembali ke versi lama, Cek sebelum merge.

- [ ] **Step 1: Create `docs/PROMPTS.md`** with the ten prompts. Each prompt is 3-8 lines, tells Claude which files to read (`CLAUDE.md`, `docs/PRD.md`, `docs/FITUR.md`), what to do, which model to use (Sonnet unless the PRD §12 table says Opus), and what to report. "Tutup hari" must: run tests, update `FITUR.md` ticks, commit, push, and write a 5-line summary of where to resume. "Tambah repo baru" follows the five steps from Ideas.md handling: Bimo ticks it in `docs/Repo_Pilihan.md`, Claude inspects it, checks conflicts, reports, installs after approval, records it.
- [ ] **Step 2: Verify** — Run: `for f in $(grep -o "docs/[A-Za-z_./-]*\.md\|CLAUDE\.md" docs/PROMPTS.md | sort -u); do [ -f "$f" ] || echo "MISSING $f"; done` — Expected: no output.
- [ ] **Step 3: Commit** — `git add docs/PROMPTS.md && git commit -m "docs: add vibe-coding prompts"`.

### Task 5: Revert guide

**Files:**
- Create: `docs/REVERT.md`

**Interfaces:**
- Consumes: the repo's real branch (`main`) and GitHub remote.
- Produces: the guide cited from `CLAUDE.md`, `PROMPTS.md`, and PRD §13.

- [ ] **Step 1: Create `docs/REVERT.md`** in plain language with, in order: (a) how to find a good version (`git log --oneline`, and the GitHub Desktop History tab); (b) safest option first: `git revert <commit>` creates a new commit that undoes a change, keeps history, and is safe to push; (c) go back to a whole earlier state without losing history: create a branch from the old commit, check it, then merge or reset on Bimo's decision; (d) the destructive option `git reset --hard <commit>` and `git push --force`, in a clearly marked warning box, with the instruction to ask Claude first and to make a backup branch (`git branch backup-YYYY-MM-DD`) before; (e) a rule to tag every finished phase (`git tag phase-1-done`) so returning to a tag is one command; (f) a "what to tell Claude" sentence Bimo can paste.
- [ ] **Step 2: Verify** — Run: `grep -n "reset --hard" docs/REVERT.md` — Expected: appears only after the `git revert` section and inside the warning box.
- [ ] **Step 3: Commit** — `git add docs/REVERT.md && git commit -m "docs: add revert guide"`.

### Task 6: Cross-check and hand-off

**Files:**
- Modify: `docs/Repo_Pilihan.md` (only if a status is stale)

- [ ] **Step 1: Cross-check** — Read PRD, FITUR, CLAUDE, PROMPTS, REVERT once against the design doc. Fix any value that differs. Run all verification commands from Tasks 1-5 again.
- [ ] **Step 2: Report to Bimo** — short summary of the five files and what he should read first (`docs/PRD.md` §4, §11, §12). Ask for approval before Phase 1 starts.
- [ ] **Step 3: Commit** — only if Step 1 changed files: `git add -A docs CLAUDE.md && git commit -m "docs: align phase 0 documents"`.
