import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;
const packageName = '@atlaskit/rovo-triggers';

// TODO: Add a vetted public-entrypoint example when one is available.
const documentation: StructuredContentSource = {
	package: {
		package: packageName,
		packagePath,
		packageJson,
		overview:
			'Cross-product Rovo pub/sub, chat parameters, postMessage, and extension-context bridge APIs.',
	},
	components: [
		{
			name: 'Subscriber',
			description: 'Subscribes a renderless React component to one Rovo trigger topic.',
			status: 'general-availability',
			verification: {
				verified: true,
				notes:
					'Use Subscriber to handle Rovo trigger events from JSX, such as a listener component mounted at a product or Studio boundary. In a function component where a hook fits, call useSubscribe from @atlaskit/rovo-triggers instead, and use usePublish to send events.',
			},
			import: { name: 'Subscriber', package: packageName, type: 'named', packagePath, packageJson },
			usageGuidelines: [
				'Render when a component-style subscription is preferable to calling useSubscribe directly.',
			],
			examples: [
				{
					name: 'Subscribe a chat host to Rovo events',
					description:
						'Mounts a renderless subscription at the product boundary that owns event handling.',
					source: `${packagePath}/examples/subscriber.tsx`,
				},
			],
			keywords: ['rovo', 'trigger', 'subscriber', 'pubsub'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'RovoPostMessagePubsubListener',
			description: 'Relays allowed Rovo postMessage payloads into the package pub/sub channel.',
			status: 'internal',
			verification: {
				verified: false,
				notes:
					'Internal part of ChatOpenerSubscriber from @atlassian/conversation-assistant, which mounts it once for the chat host, so mount ChatOpenerSubscriber instead. To send Rovo events from another window, use useRovoPostMessageToPubsub from @atlaskit/rovo-triggers/post-message-to-pubsub.',
			},
			import: {
				name: 'RovoPostMessagePubsubListener',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Mount once at the host boundary that receives cross-window Rovo trigger messages.',
			],
			examples: [
				{
					name: 'Listen for cross-window Rovo events',
					description: 'Mounts the allowlisted postMessage listener once at a chat host boundary.',
					source: `${packagePath}/examples/ai/post-message-listener.tsx`,
				},
			],
			keywords: ['rovo', 'postmessage', 'listener', 'pubsub'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'ExtensionContextBridgeClient',
			description:
				'Relays allowed extension context envelopes into Rovo triggers from an extension client.',
			status: 'early-access',
			verification: {
				verified: false,
				notes:
					'Early access: context forwarding depends on the undecided rovo-ext_context_bridge_exp rollout; the bridge does nothing while the experiment is off.',
			},
			import: {
				name: 'ExtensionContextBridgeClient',
				package: `${packageName}/extension-context-bridge/client`,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Mount at the extension boundary with a trusted transport and allowed origins.',
			],
			examples: [
				{
					name: 'Use ExtensionContextBridgeClient',
					description: 'Render the documented export in a focused, package-owned example.',
					source: `${packagePath}/examples/ai/extension-context-bridge-client.tsx`,
				},
			],
			keywords: ['rovo', 'extension', 'context', 'bridge'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'ExtensionContextBridgeHost',
			description:
				'Relays eligible product context events from Rovo triggers to an extension transport.',
			status: 'internal',
			verification: {
				verified: false,
				notes:
					'Internal part of ChatOpenerSubscriber from @atlassian/conversation-assistant, which mounts it so products can share context with the Rovo browser extension, but only when the host sets extensionContextBridgeEnabled and the rovo-ext_context_bridge_exp experiment is on. Mount ChatOpenerSubscriber instead of this bridge.',
			},
			import: {
				name: 'ExtensionContextBridgeHost',
				package: `${packageName}/extension-context-bridge/host`,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Mount once at a product root that exposes context to the Rovo extension bridge.',
			],
			examples: [
				{
					name: 'Use ExtensionContextBridgeHost',
					description: 'Render the documented export in a focused, package-owned example.',
					source: `${packagePath}/examples/ai/extension-context-bridge-host.tsx`,
				},
			],
			keywords: ['rovo', 'extension', 'context', 'host'],
			categories: ['rovo', 'events'],
		},
	],
	hooks: [
		{
			name: 'usePublish',
			description: 'Returns a stable publisher for one Rovo trigger topic.',
			status: 'general-availability',
			import: { name: 'usePublish', package: packageName, type: 'named', packagePath, packageJson },
			usageGuidelines: [
				'Use when a React component publishes multiple payloads to the same topic.',
			],
			returns: { type: '(payload: Payload) => void' },
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'trigger', 'publish', 'hook'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'useSubscribe',
			description: 'Subscribes a React component to one Rovo trigger topic.',
			status: 'general-availability',
			import: {
				name: 'useSubscribe',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use for topic-specific Rovo event handling with optional latest-event behavior.',
			],
			returns: { type: 'void' },
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'trigger', 'subscribe', 'hook'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'useSubscribeAll',
			description: 'Subscribes a React component to every Rovo trigger payload.',
			status: 'general-availability',
			import: {
				name: 'useSubscribeAll',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use only at bridge or instrumentation boundaries that intentionally observe all topics.',
			],
			returns: { type: 'void' },
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'trigger', 'subscribe all', 'hook'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'useRovoPostMessageToPubsub',
			description: 'Returns acknowledged cross-window publishing state for Rovo trigger payloads.',
			status: 'general-availability',
			import: {
				name: 'useRovoPostMessageToPubsub',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use when a Rovo payload must cross a window boundary and report acknowledgement timeout.',
			],
			returns: { type: 'ReturnType<typeof useRovoPostMessageToPubsub>' },
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'postmessage', 'pubsub', 'hook'],
			categories: ['rovo', 'events'],
		},
	],
	utilities: [
		{
			name: 'registerWorkItemChat',
			description:
				'Returns a local draft ID for a pending work item conversation in the treatment cohort.',
			status: 'early-access',
			import: {
				name: 'registerWorkItemChat',
				package: `${packageName}/work-item-chat`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Pass the draft ID in the work item chat launch event while Jira starts the session. An undefined result means the experiment is disabled.',
			],
			keywords: ['rovo', 'chat', 'work item'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'getWorkItemChatConversation',
			description: 'Resolves the linked conversation ID for the current work item chat draft.',
			status: 'early-access',
			import: {
				name: 'getWorkItemChatConversation',
				package: `${packageName}/work-item-chat`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Use the draft ID from the launch event. A null result means the session could not be linked. Pass onRejected to distinguish a failed session request from a timeout.',
			],
			keywords: ['rovo', 'chat', 'work item'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'LoomRecordingAllowedContext',
			description: 'Controls whether a subtree participates in Rovo Chat Loom recording.',
			status: 'general-availability',
			import: {
				name: 'LoomRecordingAllowedContext',
				package: '@atlaskit/rovo-triggers/loom-recording-surface',
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			type: 'Context<boolean>',
			usageGuidelines: [
				'Provide false at the host boundary to opt its prompts, follow-up chat, and submissions out of recording. The default lets the rollout gate decide.',
			],
			keywords: ['rovo', 'loom', 'recording'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'takeLinkHydration',
			description:
				'Lets Chat hydration and the opener each consume their part of a URL launch once, in either mount order.',
			status: 'general-availability',
			import: {
				name: 'takeLinkHydration',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Used by the conversation-assistant packages. When checkLinkLaunchGateAndCancelIfDisabled() is true, pass the current URL parameters to takeLinkOpen in the opener and takeLinkHydration in the store. A disabled gate cancels pending work. After applying batched URL cleanup, call releaseLinkInputAfterCleanup() so a fresh visit can use the same link.',
				'For a URL prompt, call beginLinkDraft with the selected conversation ID and pass its signal to the editor. Claim the signal with claimLinkDraft and the same conversation ID immediately before inserting the prompt, including after async work.',
				'On a local edit, call cancelPendingLinkDraft with the conversation ID. Cancel the launch when Chat closes or starts a new chat. Pending work also expires on back navigation, page hide or timeout.',
			],
			examples: [],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'isLinkLaunchInput',
			description: 'Identifies a Chat URL with a prompt or a request to open a new conversation.',
			status: 'general-availability',
			import: {
				name: 'isLinkLaunchInput',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Leave a promptless link to an existing conversation for the session card to handle.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'checkLinkLaunchGateAndCancelIfDisabled',
			description:
				'Checks the URL fixes gate and cancels pending launch actions and drafts when it is off.',
			status: 'general-availability',
			import: {
				name: 'checkLinkLaunchGateAndCancelIfDisabled',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Call before consuming URL actions so turning off the gate also stops work from an earlier mount.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'takeLinkOpen',
			description: 'Consumes the request to open Chat once, even if hydration read the link first.',
			status: 'general-availability',
			import: {
				name: 'takeLinkOpen',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Open Chat on true. False suppresses a repeated open. Only undefined allows the opener to fall back to its initial trigger.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'takeLinkOpenWithSurface',
			description:
				'Consumes the request to open Chat once, as takeLinkOpen does, and returns the surface the link asked for.',
			status: 'general-availability',
			import: {
				name: 'takeLinkOpenWithSurface',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Read open as the result of takeLinkOpen. When surface is set, open Chat in it with a source of its own, so the host can keep a Chat that is already open. The surface is set only for sidebar or mini-modal and only while the new link option gates are on.',
				"Pass 'hold' while the host has no mini-modal yet. A launch that asks for it returns held and keeps its open, which a later call takes.",
				"Pass 'unsupported' on a page that has no mini-modal. A link that asks for it is opened and recorded as a sidebar open.",
				'Pass openHost to have a launch open Chat through it. The result then has hostOpened, and the surface openHost returns is the one recorded for the launch.',
			],
			keywords: ['rovo', 'chat', 'url', 'surface'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'CHAT_LINK_DRAFT_SOURCE',
			description: 'The source of the open that openChatLinkDraft asks for.',
			status: 'general-availability',
			import: {
				name: 'CHAT_LINK_DRAFT_SOURCE',
				package: `${packageName}/chat-link-draft/source`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			usageGuidelines: [
				'Compare the source a host open handler receives with this constant, and keep a Chat that is already open when they match.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'getLinkHostRouteKey',
			description:
				"Returns a key for the host page a link landed on: its path, hash and the query parameters that are not Chat's.",
			status: 'general-availability',
			import: {
				name: 'getLinkHostRouteKey',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Compare the key from when a link was read with the key now, to tell whether the user has left the page the link was for. A launch already cancels itself on that change.',
			],
			keywords: ['rovo', 'chat', 'url', 'route'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'releaseLinkInputAfterCleanup',
			description:
				'Allows an identical link to launch again once the previous launch inputs have disappeared from the URL.',
			status: 'general-availability',
			import: {
				name: 'releaseLinkInputAfterCleanup',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Call after writing batched URL cleanup. If supplying parameters, pass the ones actually visible after the write.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'beginLinkDraft',
			description:
				'Starts a pending URL draft for the selected conversation and returns its abort signal.',
			status: 'general-availability',
			import: {
				name: 'beginLinkDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Use the conversation ID even when the host stores drafts under a space or editor key. Pass the signal through asynchronous prompt resolution.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'getApprovedLinkDraftPromptForDraft',
			description:
				'Returns the approved wording of the draft begun with the given signal, or undefined when the draft keeps its review banner.',
			status: 'early-access',
			import: {
				name: 'getApprovedLinkDraftPromptForDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Used by Chat hydration straight after beginLinkDraft. The launch has already checked its original input against the approved drafts in src/common/utils/approved-link-drafts/approvedLinkDrafts.ts, so do not pass or accept approval from anywhere else.',
				'Hide the review banner only when the inserted document is exactly the returned wording, as plain text. Approval belongs to this one draft and is not carried to a later insertion.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft', 'banner'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'hasPendingLinkDraft',
			description:
				'Checks whether a draft awaits delivery to the given conversation on the current path.',
			status: 'general-availability',
			import: {
				name: 'hasPendingLinkDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Use during conversation restoration to preserve a pending prompt across a Chat remount.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'claimLinkDraft',
			description:
				'Claims a pending URL draft once for the conversation and abort signal that created it.',
			status: 'general-availability',
			import: {
				name: 'claimLinkDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Claim immediately before changing the editor, after asynchronous work finishes. Leave the editor untouched if the claim fails.',
				'After a successful claim, report with finishLinkDraft whether the editor took the draft.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'finishLinkDraft',
			description:
				'Reports whether the editor inserted a claimed URL draft, and whether the composer showed it without the review banner, which settles the launch for its rovoChatLink handled outcome.',
			status: 'early-access',
			import: {
				name: 'finishLinkDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			keywords: ['rovo', 'chat', 'url', 'draft', 'analytics'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'cancelPendingLinkDraft',
			description:
				'Cancels a pending URL prompt and its launch if the conversation IDs match or the link has no target conversation yet.',
			status: 'general-availability',
			import: {
				name: 'cancelPendingLinkDraft',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Pass the conversation ID on a local edit so a late prompt cannot replace the edited text. Omit the ID to cancel any pending draft.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'leaveLinkConversation',
			description:
				'Cancels a pending draft on a conversation switch and discards launch actions targeting a different conversation.',
			status: 'general-availability',
			import: {
				name: 'leaveLinkConversation',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Call when selection changes. Preserve a pending draft for a conversation being restored by checking hasPendingLinkDraft first.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'cancelLinkLaunch',
			description: 'Discards outstanding open and hydration actions and aborts the pending draft.',
			status: 'general-availability',
			import: {
				name: 'cancelLinkLaunch',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Call when Chat closes or the user starts a new chat. The same URL inputs stay consumed until cleanup completes.',
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'reportLegacyLinkLaunch',
			description:
				'Records a link Chat applied while rovo_chat_url_param_fixes is off, when Chat tracks no launch, as one rovoChatLink handled outcome.',
			status: 'early-access',
			import: {
				name: 'reportLegacyLinkLaunch',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Pass the join keys from readLinkLaunchAttribution, read before hydration rewrites the address.',
			],
			keywords: ['rovo', 'chat', 'url', 'analytics', 'attribution'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'readLinkLaunchAttribution',
			description:
				"Reads a link's origin ID and campaign ID from the page's address, or from the page-load address for the launch the page was loaded with.",
			status: 'early-access',
			import: {
				name: 'readLinkLaunchAttribution',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			keywords: ['rovo', 'chat', 'url', 'analytics', 'attribution'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'subscribeToLinkLaunchOutcomes',
			description:
				'Receives the outcome of each Chat launch from a link or the draft helper once Chat has settled it, and of each click sendChatLink sent, for the rovoChatLink handled event.',
			status: 'early-access',
			import: {
				name: 'subscribeToLinkLaunchOutcomes',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			keywords: ['rovo', 'chat', 'url', 'analytics', 'attribution'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'URL_CONVERSATION_PARAMS_TO_CLEAR',
			description: 'Parameters to clear when the conversation targeted by a Chat URL is removed.',
			status: 'general-availability',
			import: {
				name: 'URL_CONVERSATION_PARAMS_TO_CLEAR',
				package: `${packageName}/params`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			usageGuidelines: [
				'Pass to updatePageRovoParams with replace history when the linked conversation is deleted or becomes inaccessible.',
			],
			examples: [],
			keywords: ['rovo', 'chat', 'conversation', 'url'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'getRovoParams',
			description: 'Parses supported Rovo Chat parameters from a URL or the current page.',
			status: 'general-availability',
			import: {
				name: 'getRovoParams',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use to read canonical Rovo Chat launch and pathway parameters.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'url', 'params'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'updatePageRovoParams',
			description:
				'Updates the current page URL with canonical Rovo Chat parameters without reloading.',
			status: 'general-availability',
			import: {
				name: 'updatePageRovoParams',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use when a host needs to persist Rovo Chat state in the address bar.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'url', 'history'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'addRovoParamsToUrl',
			description: 'Adds or updates supported Rovo Chat parameters in a URL string.',
			status: 'general-availability',
			import: {
				name: 'addRovoParamsToUrl',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use when constructing links that launch Rovo Chat with predefined state.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'url', 'launch'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'assertOnlySpecificFieldsDefined',
			description: 'Checks that only a selected set of Rovo Chat parameter fields are defined.',
			status: 'general-availability',
			import: {
				name: 'assertOnlySpecificFieldsDefined',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use to validate pathway-specific combinations of Rovo Chat parameters.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'params', 'validation'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'encodeRovoParams',
			description: 'Encodes Rovo Chat parameters as a query string or prefixed parameter object.',
			status: 'general-availability',
			import: {
				name: 'encodeRovoParams',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Use when serializing canonical parameters for URLs or router query objects.',
			],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'params', 'encode'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'getListOfRovoParams',
			description: 'Returns the supported prefixed Rovo Chat parameter names.',
			status: 'general-availability',
			import: {
				name: 'getListOfRovoParams',
				package: packageName,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'For react-resource-router, append `?` to each name to match any value and expose present parameters on `match.query`. The legacy `resourceRouterQuery: true` option returns the original set of `!=false` predicates.',
			],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'params', 'router'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'ChatEntryPoint',
			description: 'Canonical entry-point values for launching Rovo Chat.',
			status: 'general-availability',
			import: {
				name: 'ChatEntryPoint',
				package: `${packageName}/chat-entry-point`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			usageGuidelines: [
				'Use instead of ad hoc strings when identifying a Rovo Chat launch entry point.',
			],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'chat', 'entry point', 'launch'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'isBridgeMessage',
			description:
				'Checks whether an unknown value is a valid Rovo extension-context bridge envelope.',
			status: 'general-availability',
			import: {
				name: 'isBridgeMessage',
				package: `${packageName}/extension-context-bridge/transport`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use before accepting a message from a bridge transport.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'extension', 'bridge', 'type guard'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'createWindowTransport',
			description:
				'Creates an origin-restricted postMessage transport for the Rovo extension-context bridge.',
			status: 'general-availability',
			import: {
				name: 'createWindowTransport',
				package: `${packageName}/extension-context-bridge/transport`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: ['Use to connect one trusted product or extension window to its peer.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'extension', 'bridge', 'transport'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'publish',
			description: 'Publishes a Rovo trigger payload outside React.',
			status: 'general-availability',
			import: {
				name: 'publish',
				package: `${packageName}/main`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Use for non-React integrations; prefer usePublish inside React components.',
			],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'trigger', 'publish', 'pubsub'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'Topics',
			description: 'Canonical topic names supported by Rovo Triggers.',
			status: 'general-availability',
			import: {
				name: 'Topics',
				package: `${packageName}/types`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			usageGuidelines: [
				'Use a canonical topic value when publishing or subscribing to Rovo events.',
			],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'trigger', 'topics', 'events'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'ROVO_POST_MESSAGE_EVENT_TYPE',
			description: 'The canonical browser event type for Rovo postMessage trigger envelopes.',
			status: 'general-availability',
			import: {
				name: 'ROVO_POST_MESSAGE_EVENT_TYPE',
				package: `${packageName}/post-message-to-pubsub`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'constant',
			usageGuidelines: ['Use when constructing or identifying Rovo postMessage events.'],
			examples: [
				// TODO: Add AI-first example(s); see `afm-platform-documentation` skill
			],
			keywords: ['rovo', 'postmessage', 'event type', 'pubsub'],
			categories: ['rovo', 'events'],
		},
		{
			name: 'openChatLinkDraft',
			description:
				"Validates an in-product message's Rovo Chat link and opens its prompt on the current site as an editable draft that is never sent.",
			status: 'early-access',
			import: {
				name: 'openChatLinkDraft',
				package: `${packageName}/chat-link-draft`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				"Chat on the page takes the launch in place when its host has opted in with linkDraftsEnabled on ChatOpenerSubscriber, Rovo is enabled there and the helper's gates are on. The draft then opens in a new conversation with no reload. Otherwise the helper loads the same link and the page reloads, or returns 'blocked' when loading it would replace Chat state.",
				"Pass either { url } with the button URL the message is configured with, or { prompt, surface?, campaign?, atlOrigin? } where surface is 'sidebar' or 'mini-modal'. Only the Chat query params and atlOrigin of a URL are read, and the URL itself is never loaded. Add isChatLink: true beside url only when the button itself opens Chat: the URL is then read without rovoChatPathway=chat, and its draft keeps the review banner.",
				'The result reports what the helper did, not what the user sees.',
				"'opened': something on the page claimed the launch during the call. A claim is final, also when a subscriber threw after it was made. It does not confirm that the draft is on screen.",
				"'navigated': nothing claimed the launch, so the helper started loading the same link on the current site. It does not confirm that the page opens Chat.",
				"'blocked': nothing claimed the launch and the link was not loaded, because the call passed { loadLink: false } or the page's address already carries Chat state, as on Home's Chat page in a Space or the Library, or a link the page was opened with is still waiting for Chat. Nothing happens, and the caller should not load a link of its own, which would discard that state.",
				'Pass { loadLink: false } as the second argument when the page must not reload. A launch nothing on the page takes then returns blocked.',
				'Chat state is a rovoChat param Chat reads from a URL, other than the cloud ID, rovoChatSurface and a plain rovoChatPathway=chat, or rovoPendingChatId. A key Chat does not read, such as rovoChatCampaign, does not count.',
				"'rejected': the input is not a chat link with a usable prompt, or a button URL that only opens the skill browser with rovoChatSkill=:browse, or either rovo_chat_campaign_new_params or rovo_chat_url_param_fixes is off. Nothing happens, and the caller can do what it did before the helper.",
				"The prompt is read as a link's prompt is, so it can be a serialized Atlassian Document Format document as well as plain text.",
				"The link the page loads carries the requested surface as rovoChatSurface, and Chat opens in it as it does when it takes the launch in place. A Chat that is already open stays as it is, and the host can still open another surface. Without the new link option gates on that page, Chat opens in the host's default surface.",
				"Chat keeps text and attachments the user already has unsent in a new chat, as far as they are saved to the new chat's draft: it opens as it is and drops the prompt. Of two launches taken before the first prompt is inserted, only the later prompt appears. These calls still return 'opened'.",
				'Pass only copy the message is configured with. When the page loads the link, the prompt is part of the request URL, where request logs can keep it, so never pass text the user typed or text taken from the page.',
				'Do not publish the chat-link-draft event yourself. It is not replayed to late subscribers and the postMessage bridge drops it.',
			],
			returns: { type: "'opened' | 'navigated' | 'blocked' | 'rejected'" },
			examples: [
				{
					name: "Open a message button's link as a draft",
					description:
						'Passes the configured button URL to the helper from a click handler and reads the result.',
					source: `${packagePath}/examples/ai/open-chat-link-draft.tsx`,
				},
			],
			keywords: ['rovo', 'chat', 'link', 'draft', 'prompt'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'sendChatLink',
			description:
				"Sends the prompt and skill of an in-product button's Rovo Chat link on click, in the panel the link asks for.",
			status: 'early-access',
			import: {
				name: 'sendChatLink',
				package: `${packageName}/chat-link-send`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				"Pass the button's configured URL, never the page's address, the chat-new source the button publishes with today, and the publish function from usePublish('ai-mate'), so the event carries what that hook adds.",
				'The URL is read with the rules of a direct link, as a Chat link whatever its rovoChatPathway: the button opens Chat. rovoChatSurface=sidebar or mini-modal requests that panel. The host product decides the panel Chat opens in, including when Chat is already open. The event is marked consumeOnce, so one Chat sends it, even while Chat moves to another panel and two Chats are on the page. A prompt is sent as Chat sends a prompt on click today.',
				'rovoChatSkill=<slug> sends one skill chip followed by the prompt exactly as written, or the chip alone without a prompt. A slash, a web address or backticks in the prompt stay text. A skill the user cannot use is sent as written, and Chat handles it as it does for a typed one. Skills need rovo_chat_url_param_fixes; without it the prompt is sent alone.',
				'rovoChatSkill=:browse without a prompt sends nothing. openChatLinkDraft opens the skill browser in place, and when nothing on the page takes it, Chat opens without it. The page is never reloaded. With a prompt, the prompt is sent alone.',
				'Call it only while rovo_chat_campaign_new_params is on. The caller owns the rollout branch, so the old handling stays visible at the call site.',
				'A URL that cannot be read, or one with nothing to send, opens Chat empty and sends nothing.',
				"Each click on a URL that can be read records one rovoChatLink handled outcome, behind rovo_chat_campaign_attribution, with the origin ID of the URL's atlOrigin and its rovoChatCampaign. A click it publishes for has entry send: no draft was requested, and the applied panel repeats the requested one, because the host does not report which panel opened. The skill browser opened in place is recorded by the draft helper, with entry helper. A URL that cannot be read records nothing.",
				'Pass only copy the button is configured with.',
			],
			returns: { type: 'void' },
			keywords: ['rovo', 'chat', 'link', 'send', 'prompt', 'skill'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'acceptChatLinkDraft',
			description:
				"Chat's side of an openChatLinkDraft launch: rechecks the input and the rollout, claims the launch and stages its prompt as a one-time draft.",
			status: 'early-access',
			import: {
				name: 'acceptChatLinkDraft',
				package: `${packageName}/chat-link-draft/accept`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Used by the conversation-assistant packages. A message author calls openChatLinkDraft and never this.',
				'Call it from the subscriber that opens Chat, with the chat-link-draft payload, whether the Chat this page opens can deliver a draft, and whether a new chat already has unsent text or attachments. It returns the fields Chat read from the input when it took the launch, and undefined when it declined.',
				'A claim is final, so every check that can decline runs before the claim. On a result, open Chat in the returned surface and let hydration take the draft. With unsent content the launch is claimed but no draft is staged. On undefined, do nothing: the helper decides whether to load the link.',
			],
			keywords: ['rovo', 'chat', 'link', 'draft', 'prompt'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'beginLinkLaunchFromPrompt',
			description:
				'Starts a one-time launch from a prompt Chat has already accepted, as a link would, without writing to the address.',
			status: 'early-access',
			import: {
				name: 'beginLinkLaunchFromPrompt',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				'Called by acceptChatLinkDraft straight after it claims a launch. It replaces any launch still pending, and the draft goes to a new conversation. It does not open Chat.',
				"Pass the helper's original input as the third argument. The launch checks it against the approved drafts, and a draft started without it keeps its review banner.",
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
		{
			name: 'hasPendingLinkHydration',
			description:
				"Reports whether a launch from the page's address or from the helper still has a draft that no hydration has taken. A launch from the address also counts until the editor has inserted its draft.",
			status: 'early-access',
			import: {
				name: 'hasPendingLinkHydration',
				package: `${packageName}/link-launch`,
				type: 'named',
				packagePath,
				packageJson,
			},
			kind: 'function',
			usageGuidelines: [
				"Use 'helper' in a Chat that is already mounted to decide whether to run hydration again for a launch that arrived after its first hydration. Use 'address' before staging or loading another launch, which would discard the link the page was opened with.",
			],
			keywords: ['rovo', 'chat', 'url', 'draft'],
			categories: ['rovo', 'utilities'],
		},
	],
};

export default documentation;
