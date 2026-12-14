/**
 * Copy without render indentation.
 *
 * Fullscreen selection copies rendered rows, so the transcript adds one space of output
 * padding to every copied line and `markdown.codeBlockIndent` inside code blocks. Both
 * are display-only: pasting them into a shell produces a command that does not run.
 *
 * This installs a selection text transform that removes exactly the indentation the
 * renderer added, so selecting a code block copies it as written. Visual indentation is
 * unchanged.
 *
 * Requires a pi build whose `TuiAltScreen` has `setSelectionTextTransform`; on older
 * builds the widget installs nothing and selection copying stays as it was.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { Component, TUI } from "@earendil-works/pi-tui";
import { type RenderIndent, type SelectionContext, stripRenderIndent } from "./utils.ts";

interface SelectionTransformHost {
	setSelectionTextTransform(transform: (text: string, context: SelectionContext) => string): void;
}

const EMPTY_WIDGET: Component = {
	render: () => [],
	invalidate: () => {},
};

export default function (pi: ExtensionAPI) {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		// The widget factory is the supported way to reach the live TUI instance.
		ctx.ui.setWidget("copy-dedent", (tui) => {
			installSelectionTransform(pi, tui);
			return EMPTY_WIDGET;
		});
	});
}

function installSelectionTransform(pi: ExtensionAPI, tui: TUI): void {
	if (tui.mode !== "fullscreen") return;
	// Feature detection across pi versions: the hook is absent in builds before this feature.
	const host: Partial<SelectionTransformHost> = tui;
	if (typeof host.setSelectionTextTransform !== "function") return;
	host.setSelectionTextTransform((text, context) => stripRenderIndent(text, context, readRenderIndent(pi)));
}

function readRenderIndent(pi: ExtensionAPI): RenderIndent {
	const settings = pi.getSettings();
	return {
		padding: settings.outputPad ?? 1,
		codeIndent: settings.markdown?.codeBlockIndent ?? "  ",
	};
}
