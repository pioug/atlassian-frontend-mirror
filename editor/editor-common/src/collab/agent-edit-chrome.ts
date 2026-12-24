import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { PluginKey } from '@atlaskit/editor-prosemirror/state';
import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';

import type { RemoteRovoProgress, StudioEditAgent } from './index';

/**
 * Neutral transaction metadata used by agent-edit producers to request the
 * shared post-apply highlight and telepointer owned by editor-plugin-ai.
 */
export const AGENT_EDIT_CHROME_DATA = 'agentEditChromeData';

export const AGENT_EDIT_CHROME_DEFAULT_AUTO_DISMISS_AFTER_MS = 2000;
export const AGENT_EDIT_CHROME_DEFAULT_TELEPOINTER_ENABLED = true;

export type AgentEditChromeRange = {
	from: number;
	to: number;
};

// Tab-local request state. Remote targets never enter the requester’s lifecycle.
export type RovoEditProgressState = {
	agent?: StudioEditAgent;
	applied?: boolean;
	finished?: boolean;
	invocationId?: string;
	pending?: boolean;
	ranges: AgentEditChromeRange[];
	streamId: string;
};

export const rovoEditProgressKey: PluginKey<RovoEditProgressState | null> =
	new PluginKey<RovoEditProgressState | null>('rovoEditProgress');

export type RovoPresenceState = ReadonlyMap<string, RemoteRovoProgress>;

export const rovoPresenceKey: PluginKey<RovoPresenceState> = new PluginKey<RovoPresenceState>(
	'rovoPresence',
);

export type AgentEditChromeData = {
	actorUserId?: string;
	/**
	 * The agent's own id in its source system (e.g. Rovo's fixed agent UUID). Distinct from
	 * `agentIdentityAccountId`: this identifies *which agent*, not an Atlassian identity.
	 */
	agentId?: string;
	/** The Atlassian identity-service account id provisioned for the agent, if any (used to fetch/generate its avatar — see `GeneratedAvatar`). Distinct from `agentId`. */
	agentIdentityAccountId?: string;
	/** Agent display name. Shown for third-party agents, and used as the avatar's accessible label. */
	agentName?: string;
	/**
	 * The agent's `external_config_reference`. Highest-priority avatar input, and what gives
	 * out-of-the-box and third-party agents their own avatar.
	 */
	agentNamedId?: string;
	/**
	 * The agent's machine type from collab step attribution (e.g. `convo-ai`). Lets observers that
	 * only receive attribution identify the default Rovo agent, which streams with this type and no
	 * agent ids.
	 */
	agentType?: string;
	/** Lifetime of both the highlight and telepointer. Omission uses the shared static default; 0 prevents rendering. */
	autoDismissAfterMs?: number;
	/**
	 * How long the highlight fades out for once its lifetime ends, in ms. Omission, or 0, removes it
	 * at once.
	 */
	fadeOutMs?: number;
	/** Runtime CSS color value. Consumers should pass an ADS token value. */
	highlightBackgroundColor?: string;
	/** Runtime CSS color value. Consumers should pass an ADS token value. */
	highlightBorderColor?: string;
	highlightTextColor?: string;
	invocationId?: string;
	/**
	 * The producer's `autoDismissAfterMs` is the lifetime: neither a host-configured lifetime nor an
	 * experiment overrides it. The chrome also applies whatever its own experiments are set to.
	 */
	isFixedLifetime?: boolean;
	/**
	 * True for a Forge / third-party / remote agent. Drives the third-party telepointer treatment
	 * (neutral pill plus the agent name) for producers that only observe step attribution.
	 */
	isThirdParty?: boolean;
	ranges: AgentEditChromeRange[];
	/**
	 * Which badge treatment the telepointer renders. Mirrors `TelepointerAgentKind` from
	 * editor-plugin-ai's consolidated `TelepointerAvatar` component. Duplicated here as a plain
	 * string union — this package sits below the plugin and cannot import its types.
	 */
	telepointerAgentKind?: 'agent' | 'agent-third-party' | 'fallback' | 'rovo';
	/** Whether to show the telepointer. Omission uses the shared static default. */
	telepointerEnabled?: boolean;
	/** Exact telepointer label; omission uses the shared plugin's localized default. */
	telepointerLabel?: string;
	/** Runtime CSS color value for the telepointer's cursor line. Consumers should pass an ADS token value. */
	telepointerLineColor?: string;
};

export type AgentEditChromeState = AgentEditChromeData & {
	/** The highlight is fading out (`fadeOutMs`) before it is removed. */
	fading?: boolean;
	preview?: {
		doc: PMNode;
		ranges: AgentEditChromeData['ranges'];
		// Structural rebases invalidate the cached per-textblock content ranges.
		rangesAreTextblocks?: boolean;
	};
	resolvedProfileAccountId?: string;
	revision: number;
};

// Presence falls back to a participant cursor only in editors without the AI renderer.
export const agentEditChromePluginKey: PluginKey<AgentEditChromeState> =
	new PluginKey<AgentEditChromeState>('agentEditChrome');

export type AgentEditChromeDynamicConfig = {
	autoDismissAfterMs: number;
	telepointerEnabled: boolean;
};

/**
 * Resolves shared dynamic configuration at the producer boundary. The post-apply
 * chrome plugin can override the lifetime for its gated linger treatment.
 */
export const getAgentEditChromeDynamicConfig = (): AgentEditChromeDynamicConfig => ({
	autoDismissAfterMs: expVal(
		'platform_editor_agent_be_streaming',
		'highlightDurationMs',
		AGENT_EDIT_CHROME_DEFAULT_AUTO_DISMISS_AFTER_MS,
	),
	telepointerEnabled: !expVal(
		'platform_editor_agent_be_streaming',
		'telepointerDisabled',
		!AGENT_EDIT_CHROME_DEFAULT_TELEPOINTER_ENABLED,
	),
});
