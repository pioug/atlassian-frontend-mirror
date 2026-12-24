import type { ReadonlyTransaction } from '@atlaskit/editor-prosemirror/state';

import { AGENT_EDIT_CHROME_DATA, type AgentEditChromeRange } from './agent-edit-chrome';

/** Map the target through other edits, clearing it if its content has changed. */
export function mapRovoTarget(
	tr: ReadonlyTransaction,
	ranges: AgentEditChromeRange[],
): AgentEditChromeRange[] {
	const mapped: AgentEditChromeRange[] = [];
	for (const { from, to } of ranges) {
		// Keep boundary typing outside a selection. A caret stays before human typing,
		// but follows an agent insertion if its step arrives before the presence update.
		const beforeInsert = from === to && !tr.getMeta(AGENT_EDIT_CHROME_DATA);
		const start = tr.mapping.mapResult(from, beforeInsert ? -1 : 1);
		if (from === to) {
			if (start.deleted || !tr.doc.resolve(start.pos).parent.isTextblock) return [];
			mapped.push({ from: start.pos, to: start.pos });
			continue;
		}
		const end = tr.mapping.map(to, -1);
		if (start.pos >= end || !tr.before.slice(from, to).eq(tr.doc.slice(start.pos, end))) return [];
		mapped.push({ from: start.pos, to: end });
	}
	return mapped;
}
