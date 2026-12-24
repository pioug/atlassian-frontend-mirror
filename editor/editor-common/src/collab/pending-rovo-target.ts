import type { EditorState } from '@atlaskit/editor-prosemirror/state';

import { rovoEditProgressKey, rovoPresenceKey } from './agent-edit-chrome';
import type { RovoProgressMessage } from './index';

/** Keep the local stream ID private. Remote keys identify a single request within its session. */
export function getPendingRovoTargets(
	state: EditorState,
): ReadonlyMap<string, Pick<RovoProgressMessage, 'agent' | 'ranges'>> | undefined {
	const remote = rovoPresenceKey.getState(state);
	if (!remote) return;
	const local = rovoEditProgressKey.getState(state);
	if (!local?.pending || !local.ranges.length) return remote;
	return new Map<string, Pick<RovoProgressMessage, 'agent' | 'ranges'>>([
		['local', local],
		...remote,
	]);
}
