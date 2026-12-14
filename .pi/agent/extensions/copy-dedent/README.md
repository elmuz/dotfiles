# copy-dedent

Strips display-only indentation from a copied fullscreen selection.

## Problem

The fullscreen transcript copies the rendered rows. Those rows carry indentation that is not
part of the message:

- `outputPad` (default `1`) prefixes every transcript line with one space.
- `markdown.codeBlockIndent` (default `"  "`) prefixes every line inside a code block.

So selecting `bash /path/script.sh` from a code block and pasting it gives
`   bash /path/script.sh`, which does not run. Setting both to empty fixes the paste but
removes the visual indentation.

## What this does

On `session_start` it installs a selection text transform on the fullscreen TUI
(`TuiAltScreen.setSelectionTextTransform`). When a selection is copied, including copy on
select, `ctrl+x` with an active selection, and `/copy`'s selection path, the transform removes
exactly the padding the transcript added, plus the code block indent on lines inside a fence.
The fence is found by scanning the rendered frame above the selection, so a selection that
starts in the middle of a code block is still handled, and real code indentation is preserved.

Nothing is changed when the selection contains no code, other than dropping the transcript
padding, which is never message content.

## Requires

A pi build whose `TuiAltScreen` has `setSelectionTextTransform`. On older builds the extension
loads, installs nothing, and selection copying stays as it was.

## Limitations

- Code fences inside tool output (for example a `read` of a Markdown file) can toggle the
  fence state and cause the code indent to be stripped from later lines. With
  `markdown.codeBlockIndent` set to `""` the fence scan is skipped entirely.
- The transform only runs on pi's own selection copy. Terminal-level selection bypasses it.
