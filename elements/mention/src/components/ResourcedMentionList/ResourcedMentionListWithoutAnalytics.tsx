import React from 'react';

import type { WithAnalyticsEventsProps } from '@atlaskit/analytics-next/withAnalyticsEvents';

import { type MentionProvider } from '../../api/MentionResource';
import { type PresenceMap, type PresenceProvider } from '../../api/PresenceResource';
import { type MentionDescription } from '../../types';
import { SLI_EVENT_TYPE } from '../../util/analytics';
import { fireSliAnalyticsEvent } from '../../util/fire-sli-analytics-event';
import uniqueId from '../../util/id';
import debug from '../../util/logger';
import MentionList from '../MentionList';
import type { Props, State } from './index';

function applyPresence(mentions: MentionDescription[], presences: PresenceMap) {
	const updatedMentions: MentionDescription[] = [];
	for (let i = 0; i < mentions.length; i++) {
		// Shallow copy
		const mention = {
			...mentions[i],
		};
		// @ts-expect-error - TS2339 - TS2339: Property 'id' does not exist on type '{}'.
		const presence = presences[mention.id];
		if (presence) {
			// @ts-expect-error - TS2339 - TS2339: Property 'presence' does not exist on type '{}'.
			mention.presence = presence;
		}
		// @ts-expect-error - TS2345 - TS2345: Argument of type '{}' is not assignable to parameter of type 'MentionDescription'.
		updatedMentions.push(mention);
	}
	return updatedMentions;
}

function extractPresences(mentions: MentionDescription[]) {
	const presences: PresenceMap = {};
	for (let i = 0; i < mentions.length; i++) {
		const mention = mentions[i];
		// @ts-expect-error - TS18048 - TS18048: 'mention' is possibly 'undefined'.
		if (mention.presence) {
			// @ts-expect-error - TS18048 - TS18048: 'mention' is possibly 'undefined'.
			presences[mention.id] = mention.presence;
		}
	}
	return presences;
}

export class ResourcedMentionListWithoutAnalytics extends React.PureComponent<
	Props & WithAnalyticsEventsProps,
	State
> {
	private subscriberKey: string;
	private mentionListRef?: MentionList | null;

	constructor(props: Props & WithAnalyticsEventsProps) {
		super(props);
		this.subscriberKey = uniqueId('ak-resourced-mention-list');
		this.state = {
			resourceError: undefined,
			mentions: [],
		};

		this.applyPropChanges({} as Props, props);
	}

	componentDidMount(): void {
		this.subscribeMentionProvider(this.props.resourceProvider);
		this.subscribePresenceProvider(this.props.presenceProvider);
	}

	// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
	UNSAFE_componentWillReceiveProps(nextProps: Props): void {
		this.applyPropChanges(this.props, nextProps);
	}

	componentWillUnmount(): void {
		this.unsubscribeMentionProvider(this.props.resourceProvider);
		this.unsubscribePresenceProvider(this.props.presenceProvider);
	}

	// API
	selectNext = (): void => {
		if (this.mentionListRef) {
			this.mentionListRef.selectNext();
		}
	};

	selectPrevious = (): void => {
		if (this.mentionListRef) {
			this.mentionListRef.selectPrevious();
		}
	};

	selectIndex = (index: number, callback?: () => any): void => {
		if (this.mentionListRef) {
			this.mentionListRef.selectIndex(index, callback);
		}
	};

	selectId = (id: string, callback?: () => any): void => {
		if (this.mentionListRef) {
			this.mentionListRef.selectId(id, callback);
		}
	};

	chooseCurrentSelection = (): void => {
		if (this.mentionListRef) {
			this.mentionListRef.chooseCurrentSelection();
		}
	};

	mentionsCount = (): number => {
		if (this.mentionListRef) {
			return this.mentionListRef.mentionsCount();
		}

		return 0;
	};

	// internal
	private subscribeMentionProvider(mentionProvider?: MentionProvider) {
		if (mentionProvider) {
			mentionProvider.subscribe(
				this.subscriberKey,
				this.filterChange,
				this.filterError,
				undefined,
				undefined,
				this.sendAnalytics,
			);
		}
	}

	private subscribePresenceProvider(presenceProvider?: PresenceProvider) {
		if (presenceProvider) {
			presenceProvider.subscribe(this.subscriberKey, this.presenceUpdate);
		}
	}

	private unsubscribeMentionProvider(mentionProvider?: MentionProvider) {
		if (mentionProvider) {
			mentionProvider.unsubscribe(this.subscriberKey);
		}
	}

	private unsubscribePresenceProvider(presenceProvider?: PresenceProvider) {
		if (presenceProvider) {
			presenceProvider.unsubscribe(this.subscriberKey);
		}
	}

	private applyPropChanges(prevProps: Props, nextProps: Props) {
		const oldResourceProvider = prevProps.resourceProvider;
		const oldPresenceProvider = prevProps.presenceProvider;
		const oldQuery = prevProps.query;

		const newResourceProvider = nextProps.resourceProvider;
		const newPresenceProvider = nextProps.presenceProvider;
		const newQuery = nextProps.query;

		const resourceProviderChanged = oldResourceProvider !== newResourceProvider;
		const queryChanged = oldQuery !== newQuery;
		const canFilter = !!(typeof newQuery === 'string' && newResourceProvider);
		const shouldFilter = canFilter && (queryChanged || resourceProviderChanged);

		// resource provider
		if (resourceProviderChanged) {
			this.unsubscribeMentionProvider(oldResourceProvider);
			this.subscribeMentionProvider(newResourceProvider);
		}

		// presence provider
		if (oldPresenceProvider !== newPresenceProvider) {
			this.unsubscribePresenceProvider(oldPresenceProvider);
			this.subscribePresenceProvider(newPresenceProvider);
		}

		if (shouldFilter) {
			newResourceProvider.filter(newQuery);
		}
	}

	private refreshPresences(mentions: MentionDescription[]) {
		if (this.props.presenceProvider) {
			const ids = mentions.map((mention) => mention.id);
			this.props.presenceProvider.refreshPresence(ids);
		}
	}

	// internal, used for callbacks
	private filterChange = (mentions: MentionDescription[]) => {
		// Retain known presence
		const currentPresences = extractPresences(this.state.mentions);
		this.setState({
			resourceError: undefined,
			mentions: applyPresence(mentions, currentPresences),
		});
		this.refreshPresences(mentions);
	};

	private sendAnalytics = (event: string, actionSubject: string, action: string): void => {
		if (event === SLI_EVENT_TYPE) {
			fireSliAnalyticsEvent(this.props)(actionSubject, action);
		}
	};

	private filterError = (error: Error) => {
		debug('ak-resourced-mentions-list._filterError', error);
		this.setState({
			resourceError: error,
		} as State);
	};

	private presenceUpdate = (presences: PresenceMap): void => {
		this.setState({
			mentions: applyPresence(this.state.mentions, presences),
		} as State);
	};

	private notifySelection = (mention: MentionDescription) => {
		this.props.resourceProvider.recordMentionSelection(mention);
		if (this.props.onSelection) {
			this.props.onSelection(mention);
		}
	};

	private handleMentionListRef = (ref: MentionList | null) => {
		this.mentionListRef = ref;
	};

	render(): React.JSX.Element {
		const { mentions, resourceError } = this.state;

		return (
			<MentionList
				mentions={mentions}
				resourceError={resourceError}
				onSelection={this.notifySelection}
				ref={this.handleMentionListRef}
			/>
		);
	}
}
