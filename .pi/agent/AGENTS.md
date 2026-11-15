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
