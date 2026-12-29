import React from 'react';

// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuid } from 'uuid';

import type { DispatchAnalyticsEvent } from '@atlaskit/editor-common/analytics/types/dispatch-analytics-event';
import { ACTION, INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { addLinkMetadata } from '@atlaskit/editor-common/card';
import { mentionMessages } from '@atlaskit/editor-common/messages/mentions';
import { logException } from '@atlaskit/editor-common/monitoring/error';
import type { ProfilecardProvider } from '@atlaskit/editor-common/provider-factory/profile-card-provider';
import { TypeAheadAvailableNodes } from '@atlaskit/editor-common/type-ahead';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { TypeAheadHandler, TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { Fragment } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { findParentNodeOfType } from '@atlaskit/editor-prosemirror/utils';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { isResolvingMentionProvider } from '@atlaskit/mention/is-resolving-mention-provider';
import {
	MENTION_ITEM_HEIGHT,
	MENTION_ITEM_HEIGHT_REFRESHED,
} from '@atlaskit/mention/mention-item/styles';
import type {
	InlineInviteOption,
	MentionStats,
	MentionDescription,
	MentionProvider,
	TeamMember,
} from '@atlaskit/mention/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expVal } from '@atlaskit/tmp-editor-statsig/expVal';
import { PICKER_ITEM_HEIGHT } from '@atlaskit/user-picker/picker-item-content';

import { createSingleMentionFragment } from '../../editor-commands';
import type { MentionsPlugin } from '../../mentionsPluginType';
import { mentionPluginKey } from '../../pm-plugins/key';
import { ACTIONS } from '../../pm-plugins/main';
import { getMentionPluginState } from '../../pm-plugins/utils';
import type {
	FireElementsChannelEvent,
	MentionChange,
	MentionProviderWithInlineInvitePanel,
	TeamInfoAttrAnalytics,
} from '../../types';
import InviteItem, { INVITE_ITEM_DESCRIPTION } from '../InviteItem';
import { pendingInviteId } from '../pending-invite-mention';
import { AgentMentionLoadErrorItem } from './AgentMentionLoadErrorItem';
import {
	buildTypeAheadCancelPayload,
	buildTypeAheadInsertedPayload,
	buildTypeAheadInviteItemClickedPayload,
	buildTypeAheadInviteItemViewedPayload,
	buildTypeAheadRenderedPayload,
} from './analytics';
import { MentionItemWithProfileCard } from './MentionItemWithProfileCard';
import {
	MENTION_SECTION_LIMIT,
	getMentionDisplayGroup,
	isAgentMention,
	isAgentMentionLoadError,
	isInviteItem,
	isTeamStats,
	isTeamType,
	limitMentionSearchResults,
	orderMentionsForDisplay,
	shouldKeepInviteItem,
} from './utils';

type InviteOptionLookup = { option?: InlineInviteOption };
type MentionItems = ReturnType<ReturnType<typeof makeTransformMentionsToTypeAheadItems>>;

const resolveInlineInviteOption = (
	mentionProvider: MentionProvider,
	query: string,
): Promise<InviteOptionLookup> | undefined => {
	try {
		if (!fg('inline_invite_from_mentions_v2_kill_switch')) return undefined;
		const lookup = mentionProvider.getInlineInviteOption?.(query);
		return lookup?.then(
			(option) => ({ option }),
			() => ({}),
		);
	} catch {
		return undefined;
	}
};

const isPeopleSectionMention = (mention: MentionDescription): boolean =>
	!isAgentMention(mention) && !isInviteItem(mention);

const isAgentMentionLoadErrorEnabled = (
	mention:
		| (Partial<Pick<MentionDescription, 'appType' | 'id' | 'isPlaceholder' | 'userType'>> & {
				placeholderType?: string;
		  })
		| undefined,
): boolean =>
	isExperimentEnabled('platform_editor_agent_mentions_rovo_query_timeout') &&
	isAgentMentionLoadError(mention);

const shouldApplyMentionSearchOrder = (query: string): boolean => query.trim().length > 0;

// A non-selectable loading placeholder injected by the provider (e.g.
// `RovoChatMentionResource`) while the slower agent source resolves. It
// renders as a skeleton row via `@atlaskit/mention`'s `MentionItem` and
// must never be inserted or counted in rendered-mention analytics.
const isMentionPlaceholder = (
	mention: Pick<MentionDescription, 'isPlaceholder'> | undefined,
): boolean => !!mention?.isPlaceholder;

const isLoadingPlaceholder = (
	mention:
		| (Partial<Pick<MentionDescription, 'appType' | 'id' | 'isPlaceholder' | 'userType'>> & {
				placeholderType?: string;
		  })
		| undefined,
): boolean => isMentionPlaceholder(mention) && !isAgentMentionLoadErrorEnabled(mention);

const createInviteItem = ({
	currentQuery,
	isPanelAvailable,
	mentionProvider,
	onInviteItemMount,
	inlineInviteOption,
}: {
	currentQuery?: string;
	inlineInviteOption?: InlineInviteOption;
	isPanelAvailable: () => boolean;
	mentionProvider: MentionProviderWithInlineInvitePanel;
	onInviteItemMount: () => void;
}): TypeAheadItem => {
	const Panel =
		fg('inline_invite_from_mentions_v2_kill_switch') && inlineInviteOption
			? mentionProvider.InlineInvitePanel
			: undefined;
	const item: TypeAheadItem = {
		title: INVITE_ITEM_DESCRIPTION.id,
		inviteQuery: currentQuery,
		isNonInteractive: inlineInviteOption?.isDisabled,
		render: ({ isSelected, onClick, onHover }) =>
			inlineInviteOption ? (
				inlineInviteOption.render({
					selected: isSelected,
					onMount: onInviteItemMount,
					onMouseEnter: onHover,
					onSelection: onClick,
				})
			) : (
				<InviteItem
					productName={mentionProvider ? mentionProvider.productName : undefined}
					selected={isSelected}
					onMount={onInviteItemMount}
					onMouseEnter={onHover}
					onSelection={onClick}
					userRole={mentionProvider.userRole}
				/>
			),
		mention: inlineInviteOption
			? { ...INVITE_ITEM_DESCRIPTION, email: inlineInviteOption.email }
			: INVITE_ITEM_DESCRIPTION,
	};
	if (Panel && inlineInviteOption && typeof currentQuery === 'string') {
		const name = currentQuery.trim();
		const needsDomain = !inlineInviteOption.isDisabled && name.length > 0 && !name.includes('@');
		item.panel = {
			query: currentQuery,
			draft: inlineInviteOption.email ?? (needsDomain ? `${name}@` : currentQuery),
			isAvailable: isPanelAvailable,
			keepOpen: (query) => query.includes('@'),
			onOpen: inlineInviteOption.isDisabled ? undefined : inlineInviteOption.onPanelOpen,
		};
	}
	return item;
};

const makeMentionToTypeaheadItem =
	({
		useRefreshedItemHeight,
		profilecardProvider,
		dispatchAnalyticsEvent,
	}: {
		dispatchAnalyticsEvent: DispatchAnalyticsEvent | undefined;
		profilecardProvider?: Promise<ProfilecardProvider>;
		useRefreshedItemHeight: boolean;
	}) =>
	(mention: MentionDescription): TypeAheadItem => {
		const emailSearch = isExperimentEnabled('platform_editor_mentions_email_search');
		const itemHeight = emailSearch
			? PICKER_ITEM_HEIGHT
			: useRefreshedItemHeight
				? MENTION_ITEM_HEIGHT_REFRESHED
				: MENTION_ITEM_HEIGHT;
		const customComponentHeight = emailSearch
			? itemHeight + (isExperimentEnabled('platform_editor_mention_picker_spacing') ? 2 : 8)
			: itemHeight;

		if (isAgentMentionLoadErrorEnabled(mention)) {
			return {
				title: mention.id,
				render: ({ onClick }) => <AgentMentionLoadErrorItem onRetry={onClick} />,
				getCustomComponentHeight: () => {
					return customComponentHeight;
				},
				mention,
			};
		}

		if (isLoadingPlaceholder(mention)) {
			return {
				title: mention.id,
				isNonInteractive: true,
				render: ({ isSelected, onClick }) => (
					<MentionItemWithProfileCard
						mention={mention}
						selected={isSelected}
						onSelection={onClick}
						height={itemHeight}
						profilecardProvider={profilecardProvider}
						dispatchAnalyticsEvent={dispatchAnalyticsEvent}
					/>
				),
				getCustomComponentHeight: () => {
					return customComponentHeight;
				},
				mention,
			};
		}

		return {
			title: mention.id,
			render: ({ isSelected, onClick }) => (
				<MentionItemWithProfileCard
					mention={mention}
					selected={isSelected}
					onSelection={onClick}
					height={itemHeight}
					profilecardProvider={profilecardProvider}
					dispatchAnalyticsEvent={dispatchAnalyticsEvent}
				/>
			),
			getCustomComponentHeight: () => {
				return customComponentHeight;
			},
			mention,
		};
	};

export const mentionToTypeaheadItem = (mention: MentionDescription): TypeAheadItem =>
	makeMentionToTypeaheadItem({
		dispatchAnalyticsEvent: undefined,
		useRefreshedItemHeight: expVal('platform_editor_agent_mentions', 'isEnabled', false),
	})(mention);

/**
 * Caches mention typeahead items by mention ID.
 */
export function memoize<ResultFn extends (mention: MentionDescription) => TypeAheadItem>(
	fn: ResultFn,
	// eslint-disable-next-line @typescript-eslint/method-signature-style -- ignored via go/ees013 (to be fixed)
): { call: ResultFn; clear(): void } {
	// Cache results here
	const seen = new Map<string, TypeAheadItem>();

	function memoized(mention: MentionDescription): TypeAheadItem {
		// Check cache for hits
		const hit = seen.get(mention.id);

		if (hit) {
			return hit;
		}

		// Generate new result and cache it
		const result = fn(mention);
		seen.set(mention.id, result);
		return result;
	}

	return {
		call: memoized as ResultFn,
		clear: seen.clear.bind(seen),
	};
}

const buildAndSendElementsTypeAheadAnalytics =
	(fireEvent: FireElementsChannelEvent) =>
	({
		query,
		mentions,
		stats,
		mentionTypeaheadSessionId,
		agentAnalytics,
	}: {
		agentAnalytics?: {
			agentCount: number;
			agentSectioningEnabled: boolean;
		};
		mentions: MentionDescription[];
		mentionTypeaheadSessionId: string;
		query: string;
		stats?: MentionStats;
	}) => {
		let duration: number = 0;
		let userOrTeamIds: string[] | null = null;
		let teams: TeamInfoAttrAnalytics[] | null = null;
		let xProductMentionsLength: number = 0;
		if (!isTeamStats(stats)) {
			// is from primary mention endpoint which could be just user mentions or user/team mentions
			duration = stats && stats.duration;
			teams = null;
			userOrTeamIds = mentions.map((mention) => mention.id);
			xProductMentionsLength = mentions.filter((mention) => mention.isXProductUser).length;
		} else {
			// is from dedicated team-only mention endpoint
			duration = stats && stats.teamMentionDuration;
			userOrTeamIds = null;
			teams = mentions
				.map((mention) =>
					isTeamType(mention.userType)
						? {
								teamId: mention.id,
								// Ignored via go/ees005
								// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
								includesYou: mention.context!.includesYou,
								// Ignored via go/ees005
								// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
								memberCount: mention.context!.memberCount,
							}
						: null,
				)
				.filter((m) => !!m) as TeamInfoAttrAnalytics[];
		}

		const payload = buildTypeAheadRenderedPayload(
			duration,
			userOrTeamIds,
			query,
			teams,
			xProductMentionsLength,
			mentionTypeaheadSessionId,
			agentAnalytics,
		);
		fireEvent(payload, 'fabric-elements');
	};

/**
 * When a team mention is selected, we render a team link and list of member/user mentions
 * in editor content
 */
const buildNodesForTeamMention = (
	schema: Schema,
	selectedMention: MentionDescription,
	mentionProvider: MentionProvider,
	sanitizePrivateContent?: boolean,
): Fragment => {
	const { nodes, marks } = schema;
	const { name, id: teamId, accessLevel, context } = selectedMention;

	// build team link
	const defaultTeamLink = `${window.location.origin}/people/team/${teamId}`;
	const teamLink = context && context.teamLink ? context.teamLink : defaultTeamLink;
	const teamLinkNode = fg('team-mention-inline-smartlink')
		? // @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			schema.nodes.inlineCard.create({ url: teamLink })
		: // Ignored via go/ees005
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			schema.text(name!, [marks.link.create({ href: teamLink })]);

	const openBracketText = schema.text('(');
	const closeBracketText = schema.text(')');
	const emptySpaceText = schema.text(' ');

	const inlineNodes: PMNode[] = [teamLinkNode, emptySpaceText, openBracketText];

	const members: TeamMember[] = context && context.members ? context.members : [];
	members.forEach((member: TeamMember, index) => {
		const { name, id } = member;
		const mentionName = `@${name}`;
		const text = sanitizePrivateContent ? '' : mentionName;
		if (sanitizePrivateContent && isResolvingMentionProvider(mentionProvider)) {
			mentionProvider.cacheMentionName(id, name);
		}
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const userMentionNode = nodes.mention.createChecked({
			text,
			id: member.id,
			accessLevel,
			userType: 'DEFAULT',
			// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
			localId: uuid(),
		});

		inlineNodes.push(userMentionNode);
		// should not add empty space after the last user mention.
		if (index !== members.length - 1) {
			inlineNodes.push(emptySpaceText);
		}
	});

	inlineNodes.push(closeBracketText);
	return Fragment.fromArray(inlineNodes);
};

type Props = {
	agentSectionLozenge?: React.ReactNode;
	api: ExtractInjectionAPI<MentionsPlugin> | undefined;
	canOpenTypeAhead?: () => boolean;
	enableAgentSectioning?: boolean;
	fireEvent: FireElementsChannelEvent;
	handleMentionsChanged?: (mentionChanges: MentionChange[]) => void;
	HighlightComponent?: React.ComponentType<React.PropsWithChildren<unknown>>;
	mentionInsertDisplayName?: boolean;
	profilecardProvider?: Promise<ProfilecardProvider>;
	sanitizePrivateContent?: boolean;
	showAgentMentionsLabsLozenge?: boolean;
};
/**
 * Shared mentions → typeahead-items transformer used by both the
 * single-shot `getItems` Promise path and the multi-emit
 * `subscribeToItemsUpdates` path. Factoring this out avoids any
 * chance the two paths drift in subtle item-shape behaviour (invite
 * item injection, analytics emission, no-results bookkeeping).
 *
 * NOTE: `firstQueryWithoutResults` is captured by closure in
 * `createTypeAheadConfig` and intentionally mutated here as a
 * side-effect — preserves the existing single-shot semantics.
 */
const makeTransformMentionsToTypeAheadItems = ({
	canUseInlineInvite,
	fireEvent,
	getFirstQueryWithoutResults,
	onInlineInviteView,
	setFirstQueryWithoutResults,
	toItem,
	enableAgentSectioning,
}: {
	canUseInlineInvite: (provider: MentionProviderWithInlineInvitePanel) => boolean;
	enableAgentSectioning: boolean;
	fireEvent: FireElementsChannelEvent;
	getFirstQueryWithoutResults: () => string | null;
	onInlineInviteView: (
		sessionId: string,
		query: string,
		provider: MentionProviderWithInlineInvitePanel,
		onView: NonNullable<InlineInviteOption['onView']>,
	) => void;
	setFirstQueryWithoutResults: (query: string) => void;
	toItem: (mention: MentionDescription) => TypeAheadItem;
}) => {
	return ({
		mentions,
		query,
		stats,
		mentionProvider,
		contextIdentifierProvider,
		sessionId,
	}: {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		contextIdentifierProvider: any;
		mentionProvider: MentionProviderWithInlineInvitePanel;
		mentions: MentionDescription[];
		query: string;
		sessionId: string;
		stats?: MentionStats;
	}) => {
		const isSearch = shouldApplyMentionSearchOrder(query);
		const jiraAgentMentions = isExperimentEnabled('platform_editor_jira_agent_mentions_typeahead');
		const rankExact = isSearch && jiraAgentMentions;
		const displayMentions = isSearch
			? orderMentionsForDisplay(mentions, rankExact ? query : '')
			: mentions;
		// The original picker applies its limits in getSections. Only exact ranking
		// bypasses those sections and needs the limits applied before rendering.
		const results =
			rankExact && enableAgentSectioning
				? limitMentionSearchResults(displayMentions)
				: displayMentions;
		const mentionItems = results.map(toItem);
		// For a bare @ in Jira, getSections applies the row limits after analytics runs.
		// Placeholders take up a row but don't count as rendered results.
		const renderedMentions = (
			jiraAgentMentions && enableAgentSectioning && !isSearch
				? [
						...displayMentions.filter(isPeopleSectionMention).slice(0, MENTION_SECTION_LIMIT),
						...displayMentions.filter(isAgentMention).slice(0, MENTION_SECTION_LIMIT),
					]
				: results
		).filter((mention) => !isMentionPlaceholder(mention));
		const agentCount = renderedMentions.filter(isAgentMention).length;
		const agentAnalytics = {
			agentCount,
			agentSectioningEnabled: enableAgentSectioning,
		};

		buildAndSendElementsTypeAheadAnalytics(fireEvent)({
			query,
			mentions: renderedMentions,
			stats,
			mentionTypeaheadSessionId: sessionId,
			agentAnalytics,
		});

		// While a loading placeholder is present the result set isn't settled yet
		// (e.g. agents still resolving) — don't record this query as "no results",
		// or a later emission that arrives with results would be ignored.
		if (
			mentions.every(isMentionPlaceholder) &&
			!mentions.some(isLoadingPlaceholder) &&
			getFirstQueryWithoutResults() === null
		) {
			setFirstQueryWithoutResults(query);
		}

		const shouldOfferInvite =
			mentionProvider.shouldEnableInvite === true &&
			mentionItems.length <= 2 &&
			(mentionItems.length > 0 || shouldKeepInviteItem(query, getFirstQueryWithoutResults() || ''));
		const getItemsWithOptionalInvite = (inlineLookup?: InviteOptionLookup) => {
			if (!shouldOfferInvite) {
				return mentionItems;
			}

			// Recheck availability after the asynchronous recipient lookup.
			const enabledLookup =
				inlineLookup && canUseInlineInvite(mentionProvider) ? inlineLookup : undefined;
			const inlineInviteOption = enabledLookup?.option;
			const inviteEmail = inlineInviteOption?.email?.trim().toLowerCase();
			if (
				inviteEmail &&
				mentions.some(
					(mention) =>
						!isMentionPlaceholder(mention) &&
						mention.email?.trim().toLowerCase() === inviteEmail &&
						getMentionDisplayGroup(mention) === 'people',
				)
			) {
				return mentionItems;
			}

			const inviteItem = createInviteItem({
				inlineInviteOption,
				isPanelAvailable: () => canUseInlineInvite(mentionProvider),
				mentionProvider,
				currentQuery: enabledLookup ? query : undefined,
				onInviteItemMount: () => {
					fireEvent(
						buildTypeAheadInviteItemViewedPayload(
							sessionId,
							contextIdentifierProvider,
							mentionProvider.userRole,
						),
					);
					if (inlineInviteOption?.onView) {
						onInlineInviteView(sessionId, query, mentionProvider, inlineInviteOption.onView);
					}
				},
			});
			return [...mentionItems, inviteItem];
		};

		return { mentionItems, getItemsWithOptionalInvite, shouldOfferInvite };
	};
};

export const createTypeAheadConfig = ({
	agentSectionLozenge,
	canOpenTypeAhead,
	sanitizePrivateContent,
	mentionInsertDisplayName,
	fireEvent,
	HighlightComponent,
	api,
	handleMentionsChanged,
	enableAgentSectioning = false,
	showAgentMentionsLabsLozenge = false,
	profilecardProvider,
}: Props): TypeAheadHandler => {
	// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
	let sessionId = uuid();
	let firstQueryWithoutResults: string | null = null;
	let lastTypeAheadQuery = '';
	let hasReportedInviteView = false;
	const reportInviteEvent = (
		callback: 'onView' | 'onPanelOpen',
		report: NonNullable<InlineInviteOption['onView']>,
	): boolean => {
		const createAnalyticsEvent = api?.analytics?.sharedState.currentState()?.createAnalyticsEvent;
		if (!createAnalyticsEvent) return false;
		try {
			report(createAnalyticsEvent);
		} catch {
			// Provider errors can contain the recipient, so only report which callback failed.
			void logException(new Error('Mention invite analytics failed'), {
				location: 'editor-plugin-mentions',
				callback,
			});
		}
		return true;
	};
	const subscriptionKeys = new Set<string>();
	const streamRovoMentions = isExperimentEnabled('rovo_chat_mention_agents');
	const streamMentionResults = enableAgentSectioning || streamRovoMentions;

	const canUseInlineInvite = (provider?: MentionProviderWithInlineInvitePanel): boolean => {
		if (!fg('inline_invite_from_mentions_v2_kill_switch') || !provider?.getInlineInviteOption) {
			return false;
		}
		// Providers with a separate, non-editable popup do not use the panel actions.
		if (!provider.InlineInvitePanel) return true;
		const actions = api?.typeAhead?.actions;
		return (
			typeof actions?.closeItemPanel === 'function' &&
			typeof actions.registerPanelInteraction === 'function' &&
			typeof actions.submitPanelItem === 'function'
		);
	};

	// Keep the same invite flow while typing and let the provider report one decision per picker.
	let inviteDecision: { enabled: boolean; provider: MentionProvider } | undefined;
	const isInlineInviteEnabledForPicker = (
		provider: MentionProviderWithInlineInvitePanel,
		phase: 'results' | 'selection',
	): boolean => {
		if (!canUseInlineInvite(provider)) return false;
		if (!provider.InlineInvitePanel || !provider.getShouldEnableInlineInvite) return true;
		if (inviteDecision?.provider === provider) return inviteDecision.enabled;

		// A provider can change while a row is visible. Only current results can trigger evaluation.
		if (phase === 'selection') return false;

		let enabled = false;
		try {
			enabled = provider.getShouldEnableInlineInvite();
		} catch {
			// Keep Core Invites available without logging the recipient or retrying the decision.
			void logException(new Error('Mention invite provider decision failed'), {
				location: 'editor-plugin-mentions',
			});
		}
		inviteDecision = { provider, enabled };
		return enabled;
	};

	const transformMentionsToTypeAheadItems = makeTransformMentionsToTypeAheadItems({
		canUseInlineInvite,
		enableAgentSectioning,
		fireEvent,
		getFirstQueryWithoutResults: () => firstQueryWithoutResults,
		onInlineInviteView: (rowSessionId, query, provider, onView) => {
			// A streamed result or a new query can remount the row in the same picker.
			if (
				hasReportedInviteView ||
				rowSessionId !== sessionId ||
				query !== lastTypeAheadQuery ||
				!provider.InlineInvitePanel ||
				!canUseInlineInvite(provider)
			) {
				return;
			}
			hasReportedInviteView = reportInviteEvent('onView', onView);
		},
		setFirstQueryWithoutResults: (query: string) => {
			firstQueryWithoutResults = query;
		},
		toItem: memoize(
			makeMentionToTypeaheadItem({
				useRefreshedItemHeight: enableAgentSectioning,
				profilecardProvider,
				dispatchAnalyticsEvent: api?.analytics?.actions.fireAnalyticsEvent,
			}),
		).call,
	});

	const getAgentSectionLozenge = (label: string): React.ReactNode => {
		if (isExperimentEnabled('platform_editor_mention_rovo')) {
			return null;
		}
		if (agentSectionLozenge !== undefined) {
			return agentSectionLozenge;
		}
		if (showAgentMentionsLabsLozenge) {
			return <Lozenge appearance="discovery">{label}</Lozenge>;
		}
		return null;
	};

	const fireInviteItemClicked = (
		{ mode, query, stats }: Parameters<TypeAheadHandler['selectItem']>[3],
		mentionProvider: MentionProvider,
		inviteDestination?: 'coreInvitesModal' | 'inlineInvitePopup',
	): void => {
		const { contextIdentifierProvider } = api?.contextIdentifier?.sharedState.currentState() ?? {};
		fireEvent(
			buildTypeAheadInviteItemClickedPayload(
				stats.startedAt ? performance.now() - stats.startedAt : 0,
				stats.keyCount.arrowUp,
				stats.keyCount.arrowDown,
				sessionId,
				mode,
				query,
				contextIdentifierProvider,
				mentionProvider.userRole,
				inviteDestination ? { inviteDestination } : undefined,
			),
		);
	};

	const typeAhead: TypeAheadHandler = {
		canOpen: canOpenTypeAhead,
		id: TypeAheadAvailableNodes.MENTION,
		trigger: '@',
		// Custom regex must have a capture group around trigger
		// so it's possible to use it without needing to scan through all triggers again
		customRegex: '\\(?(@)',
		getHighlight: (_state: EditorState) => {
			const CustomHighlightComponent = HighlightComponent;
			if (CustomHighlightComponent) {
				return <CustomHighlightComponent />;
			}

			return null;
		},
		getItems({ query, editorState }) {
			lastTypeAheadQuery = query || '';
			const pluginState = getMentionPluginState(editorState);

			if (!pluginState?.mentionProvider) {
				return Promise.resolve([]);
			}
			const { mentionProvider } = pluginState;
			const { contextIdentifierProvider } =
				api?.contextIdentifier?.sharedState.currentState() ?? {};

			return new Promise((resolve, reject) => {
				// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
				const key = `loadingMentionsForTypeAhead_${uuid()}`;
				const mentionsSubscribeCallback = (
					mentions: MentionDescription[],
					resultQuery: string = '',
					stats?: MentionStats,
				) => {
					if (query !== resultQuery) {
						return;
					}

					mentionProvider.unsubscribe(key);
					subscriptionKeys.delete(key);
					const { getItemsWithOptionalInvite } = transformMentionsToTypeAheadItems({
						mentions,
						query,
						stats,
						mentionProvider,
						contextIdentifierProvider,
						sessionId,
					});
					resolve(getItemsWithOptionalInvite());
				};

				subscriptionKeys.add(key);

				mentionProvider.subscribe(key, mentionsSubscribeCallback, () => {
					mentionProvider.unsubscribe(key);
					subscriptionKeys.delete(key);
					reject('FETCH_ERROR');
				});

				mentionProvider.filter(query || '', {
					...contextIdentifierProvider,
					sessionId,
				});
			});
		},
		getSections({ intl }) {
			const isSearch = shouldApplyMentionSearchOrder(lastTypeAheadQuery);
			// Regrouping exact matches would put partial People above an exact Agent or Team.
			if (
				!enableAgentSectioning ||
				(isSearch && isExperimentEnabled('platform_editor_jira_agent_mentions_typeahead'))
			) {
				return [];
			}

			return [
				{
					id: 'people',
					title: intl.formatMessage(mentionMessages.typeAheadSectionPeople),
					// Leave the invite row below all mention results.
					filter: isSearch
						? ({ mention }) =>
								!!mention && !isInviteItem(mention) && getMentionDisplayGroup(mention) === 'people'
						: ({ mention }) => !mention || isPeopleSectionMention(mention),
					limit: MENTION_SECTION_LIMIT,
					sectionTitleDisplay: { showWhenQueryPresent: false, showWhenOnlySection: true },
				},
				{
					id: 'agents',
					title: intl.formatMessage(mentionMessages.typeAheadSectionAgents),
					filter: isSearch
						? ({ mention }) => !!mention && getMentionDisplayGroup(mention) === 'agents'
						: ({ mention }) => !!mention && isAgentMention(mention),
					limit: MENTION_SECTION_LIMIT,
					sectionTitleDisplay: { showWhenQueryPresent: false, showWhenOnlySection: true },
					lozenge: getAgentSectionLozenge(
						intl.formatMessage(mentionMessages.typeAheadSectionAgentsLabsLozengeLabel),
					),
				},
			];
		},
		onOpen: () => {
			inviteDecision = undefined;
			hasReportedInviteView = false;
			firstQueryWithoutResults = null;
			lastTypeAheadQuery = '';
		},
		onItemPanelOpen(state, item, meta) {
			const { mentionProvider } = getMentionPluginState(state);
			if (mentionProvider?.shouldEnableInvite && isInviteItem(item.mention)) {
				fireInviteItemClicked(meta, mentionProvider, 'inlineInvitePopup');
				if (item.panel?.onOpen && canUseInlineInvite(mentionProvider)) {
					reportInviteEvent('onPanelOpen', item.panel.onOpen);
				}
			}
		},
		selectItem(state, item, insert, meta) {
			const { mode, stats, query, sourceListItem } = meta;
			const { schema } = state;

			// Placeholder isn't selectable. Return `false` (not a transaction) so
			// the runtime keeps the dropdown open; a transaction would close it.
			if (item.isNonInteractive || isLoadingPlaceholder(item.mention)) {
				return false;
			}

			const pluginState = getMentionPluginState(state);
			const { mentionProvider } = pluginState;
			const { contextIdentifierProvider } =
				api?.contextIdentifier?.sharedState.currentState() ?? {};

			const mentionContext = {
				...contextIdentifierProvider,
				sessionId,
			};

			if (isAgentMentionLoadErrorEnabled(item.mention)) {
				mentionProvider?.filter(query || '', mentionContext);
				return false;
			}

			if (item.mention.localId && item.mention.id === pendingInviteId(item.mention.localId)) {
				// A provisional chip is not a directory selection. Preserve its stable local ID.
				return insert(
					createSingleMentionFragment({
						mentionProvider,
						mentionInsertDisplayName,
						tr: state.tr,
						sanitizePrivateContent,
					})(item.mention),
				);
			}
			const { id, name, nickname, accessLevel, userType, isXProductUser } = item.mention;
			const isAgentMentionSelection = isAgentMention(item.mention);
			const isAgentMentionInsertion =
				isAgentMentionSelection && expVal('platform_editor_agent_mentions', 'isEnabled', false);
			// userType can be missing for provider-only agent mentions. Copy/paste cannot
			// see appType, so persist APP only when there is no explicit userType.
			const persistedUserType = isAgentMentionInsertion && userType == null ? 'APP' : userType;

			if (mentionProvider && !isInviteItem(item.mention)) {
				mentionProvider.recordMentionSelection(item.mention, mentionContext);
			}

			if (mentionProvider && mentionProvider.shouldEnableInvite && isInviteItem(item.mention)) {
				// Don't fire event and the callback with selection by space press
				if (mode !== 'space') {
					// The previous row can still be visible while the current query resolves.
					if (item.inviteQuery !== undefined && item.inviteQuery !== query) {
						return false;
					}
					const inlineInviteEnabled = isInlineInviteEnabledForPicker(mentionProvider, 'selection');
					const inlineInviteEmail =
						inlineInviteEnabled && mentionProvider.showInlineInvitePopup
							? item.mention.email
							: undefined;
					const inviteDestination = inlineInviteEmail
						? 'inlineInvitePopup'
						: inlineInviteEnabled && mentionProvider.onInviteItemClick
							? 'coreInvitesModal'
							: undefined;
					fireInviteItemClicked(meta, mentionProvider, inviteDestination);
					if (inlineInviteEmail) {
						const localId = crypto.randomUUID();
						const pendingMention = createSingleMentionFragment({
							mentionProvider,
							mentionInsertDisplayName,
							tr: state.tr,
							sanitizePrivateContent,
						})({
							id: localId,
							name: inlineInviteEmail,
							nickname: inlineInviteEmail,
							localId,
							userType: 'DEFAULT',
							accessLevel: 'CONTAINER',
						});
						const tr = insert(pendingMention);
						mentionProvider.showInlineInvitePopup?.(inlineInviteEmail, localId);
						return tr;
					}
					mentionProvider.onInviteItemClick?.('mention');
				}
				return state.tr;
			}

			let taskListId: string | undefined, taskItemId: string | undefined;
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			const taskList = findParentNodeOfType(state.schema.nodes.taskList)(state.selection);
			if (taskList) {
				taskListId = taskList.node.attrs.localId;
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				const taskItem = findParentNodeOfType(state.schema.nodes.taskItem)(state.selection);
				if (taskItem) {
					taskItemId = taskItem.node.attrs.localId;
				}
			}

			// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
			const mentionLocalId = uuid();
			if (handleMentionsChanged) {
				const mentionChange = {
					id,
					localId: mentionLocalId,
					method: 'typed' as const,
					type: 'added' as const,
					...(isAgentMentionInsertion ? { shouldSuppressMentionNotification: true } : {}),
				};

				if (taskItemId) {
					handleMentionsChanged([{ ...mentionChange, taskLocalId: taskItemId }]);
				} else {
					handleMentionsChanged([mentionChange]);
				}
			}

			fireEvent(
				buildTypeAheadInsertedPayload(
					stats.startedAt ? performance.now() - stats.startedAt : 0,
					stats.keyCount.arrowUp,
					stats.keyCount.arrowDown,
					sessionId,
					mode,
					item.mention,
					mentionLocalId,
					sourceListItem.map((x) => x.mention),
					query,
					contextIdentifierProvider,
					taskListId,
					taskItemId,
					isAgentMentionSelection,
					enableAgentSectioning,
				),
			);

			// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
			sessionId = uuid();

			if (mentionProvider && isTeamType(userType)) {
				const teamMentionTr = insert(
					buildNodesForTeamMention(schema, item.mention, mentionProvider, sanitizePrivateContent),
				);

				return addLinkMetadata(state.selection, teamMentionTr, {
					action: ACTION.INSERTED,
					inputMethod: INPUT_METHOD.MENTION_TYPEAHEAD,
				});
			}

			if (
				!isAgentMentionInsertion &&
				isXProductUser &&
				mentionProvider &&
				mentionProvider.inviteXProductUser
			) {
				mentionProvider.inviteXProductUser(id, name);
			}

			const tr = insert(
				createSingleMentionFragment({
					mentionProvider,
					mentionInsertDisplayName,
					tr: state.tr,
					sanitizePrivateContent,
					suppressInviteXProductUser: isAgentMentionInsertion,
				})({
					name,
					id,
					userType: persistedUserType,
					nickname,
					localId: mentionLocalId,
					accessLevel,
					isXProductUser,
				}),
			);

			if (isAgentMentionInsertion) {
				tr.setMeta(mentionPluginKey, {
					action: ACTIONS.SET_PENDING_TYPED_AGENT_MENTION,
					params: { localId: mentionLocalId, name },
				});
				// Cache the agent name so pasted mentions (where attrs.text is stripped)
				// can recover it synchronously via resolveMentionName() cache hit.
				if (name && mentionProvider && isResolvingMentionProvider(mentionProvider)) {
					mentionProvider.cacheMentionName(id, name);
				}
			}

			return tr;
		},
		dismiss({ editorState, query, stats, wasItemInserted }) {
			inviteDecision = undefined;
			firstQueryWithoutResults = null;
			const pickerElapsedTime = stats.startedAt ? performance.now() - stats.startedAt : 0;

			if (!wasItemInserted) {
				fireEvent(
					buildTypeAheadCancelPayload(
						pickerElapsedTime,
						stats.keyCount.arrowUp,
						stats.keyCount.arrowDown,
						sessionId,
						query || '',
					),
					'fabric-elements',
				);
			}

			const pluginState = getMentionPluginState(editorState);

			if (pluginState?.mentionProvider) {
				const mentionProvider = pluginState.mentionProvider;

				for (const key of subscriptionKeys) {
					mentionProvider.unsubscribe(key);
				}
			}
			subscriptionKeys.clear();

			// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
			sessionId = uuid();
		},
	};

	// The invite option can update a completed result even for providers that only emit once.
	const subscribeToItemsUpdates: NonNullable<TypeAheadHandler['subscribeToItemsUpdates']> = ({
		query,
		editorState,
	}) => {
		lastTypeAheadQuery = query || '';
		const pluginState = getMentionPluginState(editorState);
		if (!pluginState?.mentionProvider) {
			return { initial: Promise.resolve([]), subscribe: () => () => {} };
		}
		const mentionProvider: MentionProviderWithInlineInvitePanel = pluginState.mentionProvider;
		const canResolveInlineInvite = canUseInlineInvite(mentionProvider);
		const { contextIdentifierProvider } = api?.contextIdentifier?.sharedState.currentState() ?? {};

		// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
		const key = `loadingMentionsForTypeAhead_${uuid()}`;
		let initialResolve: ((items: Array<TypeAheadItem>) => void) | null = null;
		let initialReject: ((reason?: unknown) => void) | null = null;
		let initialResolved = false;
		let updateCallback: ((items: Array<TypeAheadItem>) => void) | null = null;
		let pendingUpdate: Array<TypeAheadItem> | null = null;
		let unsubscribed = false;

		let pendingOption: Promise<InviteOptionLookup> | undefined;
		let resolvedOption: InviteOptionLookup | null | undefined;
		let latestInviteItems: MentionItems | undefined;
		const inviteSessionId = sessionId;
		const unsubscribeFromProvider = () => {
			if (subscriptionKeys.delete(key)) {
				mentionProvider.unsubscribe(key);
			}
		};

		const initial = new Promise<Array<TypeAheadItem>>((resolve, reject) => {
			initialResolve = resolve;
			initialReject = reject;
		});

		const isCurrent = () =>
			!unsubscribed &&
			(!canResolveInlineInvite || (inviteSessionId === sessionId && query === lastTypeAheadQuery));

		const publishItems = (items: Array<TypeAheadItem>) => {
			if (!isCurrent()) {
				return;
			}
			if (!initialResolved) {
				initialResolved = true;
				initialResolve?.(items);
			} else if (!updateCallback && (enableAgentSectioning || canResolveInlineInvite)) {
				// An update can arrive before the typeahead installs its subscriber.
				pendingUpdate = items;
			} else {
				updateCallback?.(items);
			}
		};

		const publishWithInlineInvite = (items: MentionItems) => {
			const { mentionItems, getItemsWithOptionalInvite } = items;
			// Decide at the common invite opportunity, before filtering editable recipients.
			if (!isInlineInviteEnabledForPicker(mentionProvider, 'results')) {
				latestInviteItems = undefined;
				publishItems(getItemsWithOptionalInvite());
				return;
			}
			if (mentionProvider.InlineInvitePanel && query.trim() === '') {
				publishItems(mentionItems);
				return;
			}
			if (resolvedOption !== undefined) {
				publishItems(getItemsWithOptionalInvite(resolvedOption ?? undefined));
				return;
			}

			if (!pendingOption) {
				pendingOption = resolveInlineInviteOption(mentionProvider, query);
				if (!pendingOption) {
					// Cache a synchronous decline so streamed results keep the conventional row.
					resolvedOption = null;
					publishItems(getItemsWithOptionalInvite());
					return;
				}

				void pendingOption.then((result) => {
					resolvedOption = result;

					const latest = latestInviteItems;
					latestInviteItems = undefined;
					if (!latest || !isCurrent()) {
						return;
					}
					const resolvedItems = latest.getItemsWithOptionalInvite(result);
					if (resolvedItems !== latest.mentionItems) {
						publishItems(resolvedItems);
					}
				});
			}

			latestInviteItems = items;
			publishItems(mentionItems);
		};

		const mentionsSubscribeCallback = (
			mentions: MentionDescription[],
			resultQuery: string = '',
			stats?: MentionStats,
		) => {
			if (query !== resultQuery || !isCurrent()) {
				return;
			}
			if (!streamMentionResults) {
				unsubscribeFromProvider();
			}
			const items = transformMentionsToTypeAheadItems({
				mentions,
				query,
				stats,
				mentionProvider,
				contextIdentifierProvider,
				sessionId,
			});
			if (canResolveInlineInvite && items.shouldOfferInvite) {
				publishWithInlineInvite(items);
				return;
			}
			latestInviteItems = undefined;
			publishItems(items.getItemsWithOptionalInvite());
		};

		subscriptionKeys.add(key);
		mentionProvider.subscribe(key, mentionsSubscribeCallback, () => {
			latestInviteItems = undefined;
			unsubscribeFromProvider();
			if (!initialResolved) {
				initialResolved = true;
				initialReject?.('FETCH_ERROR');
			}
		});

		mentionProvider.filter(query || '', {
			...contextIdentifierProvider,
			sessionId,
		});

		return {
			initial,
			subscribe: (update) => {
				if (updateCallback) {
					throw new Error('TypeAhead mention updates support only one subscriber');
				}
				updateCallback = update;
				if (pendingUpdate) {
					updateCallback(pendingUpdate);
					pendingUpdate = null;
				}
				return () => {
					unsubscribed = true;
					latestInviteItems = undefined;
					updateCallback = null;
					pendingUpdate = null;
					unsubscribeFromProvider();
					// If cleanup runs before the first emission, settle the initial
					// promise so its `.then` chain (and the closures it holds) is
					// released instead of pending forever.
					if (!initialResolved) {
						initialResolved = true;
						initialResolve?.([]);
					}
				};
			},
		};
	};

	typeAhead.subscribeToItemsUpdates = subscribeToItemsUpdates;
	typeAhead.shouldSubscribeToItemsUpdates = ({ editorState }) => {
		const provider = getMentionPluginState(editorState)?.mentionProvider;
		return streamMentionResults || canUseInlineInvite(provider);
	};

	return typeAhead;
};
