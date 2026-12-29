import React, { memo, useEffect } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { isSameEmojiId, useStableEmojiId } from '../../hooks/useStableEmojiId';
import { sampledUfoRenderedEmoji } from '../../util/analytics/sampledUfoRenderedEmoji';
import { ufoExperiences } from '../../util/analytics/ufoExperiences';
import { SAMPLING_RATE_EMOJI_RENDERED_EXP } from '../../util/constants';
import {
	ResourcedEmojiComponent,
	type Props as ResourcedEmojiProps,
} from './ResourcedEmojiComponent';
import { UfoErrorBoundary } from './UfoErrorBoundary';

export interface Props extends ResourcedEmojiProps {}

const ResourcedEmojiInner = (props: React.PropsWithChildren<Props>): React.JSX.Element => {
	const { optimisticImageURL } = props;
	const emojiId = useStableEmojiId(props.emojiId);

	useEffect(() => {
		if (!emojiId) {
			return;
		}

		sampledUfoRenderedEmoji(emojiId).start({
			samplingRate: SAMPLING_RATE_EMOJI_RENDERED_EXP,
		});
		ufoExperiences['emoji-rendered'].getInstance(emojiId.id || emojiId.shortName).addMetadata({
			source: 'ResourcedEmoji',
			emojiId: emojiId.id,
			isOptimisticImageURL: !!optimisticImageURL,
		});
		return () => {
			sampledUfoRenderedEmoji(emojiId).abort({
				metadata: {
					source: 'ResourcedEmoji',
					reason: 'unmount',
				},
			});
		};
	}, [emojiId, optimisticImageURL]);

	return (
		<UfoErrorBoundary
			experiences={[
				ufoExperiences['emoji-rendered'].getInstance(props.emojiId.id || props.emojiId.shortName),
			]}
		>
			<ResourcedEmojiComponent {...props} />
		</UfoErrorBoundary>
	);
};

const arePropsEqual = (
	previous: React.PropsWithChildren<Props>,
	next: React.PropsWithChildren<Props>,
): boolean => {
	if (!isExperimentEnabled('platform_emoji_reduce_rerenders')) {
		return false;
	}
	const nextKeys = Object.keys(next) as (keyof React.PropsWithChildren<Props>)[];
	// Same number of keys and every next key on previous means the two key sets are equal.
	return (
		Object.keys(previous).length === nextKeys.length &&
		nextKeys.every(
			(key) =>
				Object.prototype.hasOwnProperty.call(previous, key) &&
				(key === 'emojiId'
					? isSameEmojiId(previous.emojiId, next.emojiId)
					: Object.is(previous[key], next[key])),
		)
	);
};

const MemoisedResourcedEmoji = memo(ResourcedEmojiInner, arePropsEqual);

// Kept as a plain function component so the exported type does not change for consumers.
const ResourcedEmoji = (props: React.PropsWithChildren<Props>): React.JSX.Element => (
	<MemoisedResourcedEmoji {...props} />
);

export default ResourcedEmoji;
