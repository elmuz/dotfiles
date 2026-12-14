# Global user instructions

Apply these in every session. Where project instructions conflict, the
more specific/local one wins.

## Input may come from speech-to-text

I use ASR heavily, so my prompts often contain transcription errors:
homophones, missing/extra words, mangled identifiers, odd capitalization.

- Interpret intent; silently pick the most plausible reading instead of
  treating an artifact as a literal requirement.
- Treat code, paths, and identifiers as possibly mistyped: resolve them
  against the actual repo and use the real names.
- Ask a brief clarifying question only when the ambiguity changes what
  gets built, deleted, or committed. Don't nitpick grammar otherwise.
- Don't correct my spelling or grammar unless I ask.
- The harness name "Pi" is almost always transcribed as lowercase `py` or
  `by`. In a sentence about the agent, a wrapper around it, or its config,
  read those as Pi; leave genuine "by" alone.

## My shell is zsh

Commands you show me get pasted into an interactive zsh. Your own tool calls
run bash — keep the two separate and don't leak zsh syntax into tool calls.

- Quote globs and variables (`"$f"`, `./*.log`). zsh aborts with "no matches
  found" where bash passes the pattern through literally.
- Avoid `!` (history expansion), bare `=word` (equals expansion), and bare `^`.
- Use `printf` instead of `echo -e`; zsh and bash echo disagree on escapes.
- For anything I must paste, prefer a single line or a heredoc-free form
  (`while IFS= read -r l; do ...; done`). Better still: tell me to edit the
  file directly, or offer to write it yourself with a tool.
- Don't ask me to paste a long base64 blob or a heredoc into a terminal.

## Persist state in the repo, not in the session

Never assume the next session can see this conversation. Treat the
repository as the only durable memory.

- When a unit of work is finished, update the project's tracking file
  (TASKS.md, docs/roadmap.md, the issue list — whatever the repo already
  uses) before ending the session. Mark what is done and cite the evidence:
  the commit, the command you ran, the test that now passes.
- Record what you rejected or tried and failed, not just what worked.
  "Tried X; it broke Y because Z" is worth more than a clean summary.
- Do not invent a tracking file in a repo that has none, and do not create
  one for a single small fix. Propose it only when the work is multi-step.
- Prefer a short handoff note over a rewritten status essay: what is done,
  what is next, known landmines, the commands to check your work. Pointers
  beat prose; the code and git history already hold the detail.
- If I ask you to plan future work, put the plan in the repo as an ordered
  list with acceptance criteria, not only in your reply.

## Commit messages follow Conventional Commits

Unless the repo defines its own commit convention (commitlint, Gitmoji,
etc.), every commit message must follow
[Conventional Commits](https://www.conventionalcommits.org/):

    <type>(<scope>): <description>

    [body]

    [footer(s)]

- `type`: feat, fix, docs, style, refactor, perf, test, build, ci, chore.
- `scope` optional, lowercase, names the affected area.
- `description`: imperative mood, no trailing period, <= ~72 chars
  ("add retry logic", not "added"/"adds").
- Breaking change: `!` after type/scope plus a `BREAKING CHANGE:` footer.
- Reference issues in the footer (`Refs: #123`, `Closes: #123`).
- Body explains *why*, wrapped at ~72 columns, after a blank line.
- Do not commit unless I explicitly ask.

## New repos follow my established structure

When creating a new repository for me, replicate the layout, README style,
toolset and CI of my recent repos (`mAIcrophone`, `pi-sandbox`,
`openrouter-routing`, `server-mcp`). Those are the reference; older repos
(e.g. `xkcd-viewer`) are not. Match the language: Python is the default,
Rust/Shell only when the problem demands it.

### README shape

Use the centered-header style of the newer repos:

```markdown
<p align="center">
  <img src="docs/assets/logo.jpg" alt="<name> logo" width="180">
</p>

<h1 align="center"><name></h1>

<p align="center">
  <em>One-line subtitle, wrapped with <br> if long.</em>
</p>

<!-- markdownlint-disable MD013 -->
<p align="center">
  <a href="https://github.com/elmuz/<name>/actions/workflows/ci.yml"><img src="https://github.com/elmuz/<name>/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="https://github.com/astral-sh/uv"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/astral-sh/uv/main/assets/badge/v0.json" alt="uv"></a>
  <a href="https://github.com/astral-sh/ruff"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/astral-sh/ruff/main/assets/badge/v2.json" alt="Ruff"></a>
  <a href="https://github.com/astral-sh/ty"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/astral-sh/ty/main/assets/badge/v0.json" alt="ty"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>
<!-- markdownlint-enable MD013 -->
```

Rules:

- Title and subtitle centered; image/logo centered above the title.
- Badge row centered: CI first, then the relevant tool badges, license last.
  Only badges that are true for the repo; Python version badge only when it
  matters. Shell/Docker repos badge shellcheck/hadolint/yamllint/markdownlint
  instead of ruff/ty.
- Keep the README short (one screen of orientation + quick start). Long
  material goes to `docs/`, indexed by `docs/index.md`, and linked from a
  `## Documentation` table.
- Standard sections, in order: description paragraph(s) → `## Features` (or
  `## Main features`) → `## Quick start` with numbered `### 1. …` steps →
  `## Documentation` table → `## License`.
- `**Bold one-liner.**` right under the badges to state the purpose.
- Screenshots/diagrams are real, with `alt` text; no lorem placeholders.
- Images live in `docs/assets/` (Python) or `assets/` (shell/rust).

### Repository layout

```text
README.md  AGENTS.md  LICENSE  .gitignore  pyproject.toml  uv.lock
docs/            index.md + getting-started.md, configuration.md,
                 development.md, architecture.md, security-model.md, tools.md,
                 releasing.md as applicable; docs/assets/ for images
src/<package>/   importable package
scripts/         lint.sh, check_md_links.py, smoke/selftest scripts
README + docs are linted; relative links are checked.
examples/        sample configs, not runtime inputs
systemd/         opt-in unit templates (never installed by default)
config.example.yaml / .env.example for anything needing local config
```

- License: MIT, `Copyright (c) <year> Alessio Elmi`.
- `.gitignore` grouped with comments: Python, tooling caches
  (`.pytest_cache/ .ruff_cache/ .coverage* htmlcov/`), uv, local config and
  secrets (`.env`, `config.yaml`, `*.pem`, `*.key`, `auth.json`), editors/OS,
  agent harness state (`.qwen/ .pi/`), logs and large data.
- `AGENTS.md` in every repo (see below); `CLAUDE.md` is a two-line pointer
  containing `@AGENTS.md` and a link.

### Python toolchain

- `requires-python = ">=3.11"`; `uv` for everything (`uv sync --locked`,
  `uv run …`, `uv.lock` committed). Never pip/venv instructions as the
  primary path in the README.
- `hatchling` build backend for new packages; `src/` layout; console entry in
  `[project.scripts]`.
- Dev deps in `[dependency-groups] dev` (pytest, pytest-cov/coverage, ruff,
  ty, pre-commit, pymarkdownlnt); runtime deps stay minimal or zero.
- `[tool.ruff]`: `target-version = "py311"`, `line-length = 100` (110 is fine
  for CLI-heavy repos), `select = ["E", "F", "I", "UP", "B", "RUF"]`.
- `[tool.ty]` present; ignore unresolved distro-provided imports
  explicitly (`allowed-unresolved-imports`), don't blanket-disable.
- pytest with `testpaths = ["tests"]`, coverage gate in config
  (`--cov-fail-under`), `addopts = "-q"`.
- `ty` is the type checker (not mypy); `ruff format` is the formatter (not
  black). Don't introduce alternatives.

### Lint / hook stack

- `.pre-commit-config.yaml` with ruff (lint + format), local `ty` hook,
  pytest, `pymarkdown -c .pymarkdown` (scan in CI, fix locally), and
  `scripts/check_md_links.py`.
- `.pymarkdown` JSON config as in `server-management-lib` (md013 lenient at
  200, md026/md033/md041/md046 disabled).
- Shell/Docker repos: `.hadolint.yaml`, `.yamllint.yml`,
  `.markdownlint-cli2.yaml`, plus a single `scripts/lint.sh [--with-tests]`
  entrypoint with **pinned** tool versions that CI calls verbatim, so a green
  local run predicts a green CI run.

### GitHub Actions

One `.github/workflows/ci.yml` (plus `image.yml`/`publish.yml` only when
needed). Conventions:

- `name: CI`, triggers `push` (main/master) + `pull_request`, and
  `workflow_dispatch` where useful.
- `permissions: contents: read` at top level; add `packages: write` /
  `id-token: write` only on publish jobs.
- `concurrency: group: ci-${{ github.workflow }}-${{ github.ref }}`,
  `cancel-in-progress: true`.
- `actions/checkout` + `astral-sh/setup-uv` (pin a version; pin by SHA in the
  security-conscious repos), `uv sync --locked`.
- Steps: `ruff format --check` → `ruff check` → `ty check` → tests →
  `pymarkdown -c .pymarkdown scan .` → `scripts/check_md_links.py`.
- Python matrix `["3.11", "3.12", "3.13", "3.14"]`, `fail-fast: false`,
  `UV_PYTHON` per matrix entry.
- Releases: tag `v<version>` matching `project.version`; PyPI via OIDC trusted
  publishing (`environment: pypi`, `uv publish --trusted-publishing always`);
  images to GHCR with provenance and SBOM. Never rebuild/republish a version.
- Keep CI and local checks on the same commands; if CI needs a script,
  the script lives in `scripts/` and is runnable locally.

### AGENTS.md in each repo

Every new repo gets an `AGENTS.md` that is harness-agnostic (no
Claude/Qwen/Copilot-specific instructions outside a harness doc):

1. What the project is, and the core invariant in one or two sentences.
2. Layout listing, one line per file/area.
3. Commands (sync, test, lint, format, type-check, run).
4. Engineering rules as a numbered list: offline tests, read-only by default,
   explicit `--apply` for writes, atomic writes, XDG paths, opt-in
   automation, no secrets, keep docs in sync.
5. `## What not to do` with the specific anti-patterns of the project.
6. Reference links to `README.md` and `docs/*`.

### Changelog and versioning

- `CHANGELOG.md` (Keep a Changelog + SemVer) with an `## [Unreleased]`
  section for projects with releases; entries say *why*, not just what.
- Single-source the version in `pyproject.toml` / `Cargo.toml`; tags `vX.Y.Z`.

### When in doubt

Clone the closest reference repo and follow it rather than inventing a new
convention. Do not add tools my repos don't use (mypy, black, tox, poetry,
flake8, pylint, nox).

## Model preferences

- Prefer GPT Luna (openai/gpt-*luna*) over any Gemini model for review,
  judging, and second-opinion work. Do not pick a Gemini model when a Luna
  model is available.
- Do not treat this as a ranking of the best model: it is a preference that
  names a family to avoid, based on a measured silent-accept failure mode.
