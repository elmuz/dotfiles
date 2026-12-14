/**
 * Pure helpers for stripping the indentation the transcript adds for layout.
 *
 * The fullscreen TUI copies rendered rows, so a copied line carries the transcript
 * padding and, inside a code block, the markdown code block indent. Neither is part
 * of the message text, but a row slice cannot tell them apart from real indentation.
 */

/** Screen context of a copied selection, as handed to a TUI selection transform. */
export interface SelectionContext {
	readonly lines: readonly string[];
	readonly startRow: number;
	readonly endRow: number;
}

export interface RenderIndent {
	/** Spaces `outputPad` adds to every rendered transcript line. */
	readonly padding: number;
	/** Prefix `markdown.codeBlockIndent` adds to code block lines. */
	readonly codeIndent: string;
}

const FENCE = /^(?:```|~~~)/;

/**
 * Remove render indentation from a copied selection.
 *
 * Padding is removed from every line, since the transcript adds it unconditionally.
 * The code block indent is only removed from lines inside a fence, found by scanning
 * the rendered frame above the selection: a selection can start in the middle of a
 * code block, so the opening fence is not necessarily part of the text.
 */
export function stripRenderIndent(text: string, context: SelectionContext, indent: RenderIndent): string {
	const lines = text.split("\n");
	const fenceTracksCode = indent.codeIndent.length > 0;
	let inCode = false;
	if (fenceTracksCode) {
		for (let row = 0; row < context.startRow; row++) {
			inCode = nextFenceState(context.lines[row] ?? "", indent.padding, inCode);
		}
	}
	const result: string[] = [];
	for (let index = 0; index < lines.length; index++) {
		const row = context.startRow + index;
		const screenLine = context.lines[row] ?? "";
		const isFence = fenceTracksCode && FENCE.test(stripSpaces(screenLine, indent.padding));
		const stripCode = fenceTracksCode && inCode && !isFence;
		if (isFence) inCode = !inCode;
		result.push(stripRenderPrefix(lines[index] ?? "", indent.padding, stripCode ? indent.codeIndent : ""));
	}
	return result.join("\n");
}

/** Fence state after a rendered line, treating the line itself as a possible fence. */
function nextFenceState(screenLine: string, padding: number, inCode: boolean): boolean {
	return FENCE.test(stripSpaces(screenLine, padding)) ? !inCode : inCode;
}

/** Drop up to `count` leading spaces, so a partially padded line is still stripped. */
function stripSpaces(line: string, count: number): string {
	let removed = 0;
	while (removed < count && line.charCodeAt(removed) === 32) removed++;
	return line.slice(removed);
}

/**
 * Drop the padding and, when asked, the exact code block prefix. The prefix is removed
 * only when it matches, so code that lost its render indent through wrapping is left alone.
 */
function stripRenderPrefix(line: string, padding: number, codeIndent: string): string {
	const unpadded = stripSpaces(line, padding);
	return codeIndent.length > 0 && unpadded.startsWith(codeIndent)
		? unpadded.slice(codeIndent.length)
		: unpadded;
}
