import React from 'react';

import Skeleton from '@atlaskit/skeleton';
import { token } from '@atlaskit/tokens';

import type { IconSize } from '../types';

const sizeInPixels: Record<IconSize, number> = {
	small: 12,
	medium: 16,
};

export type IconSkeletonProps = {
	/**
	 * Whether the skeleton uses a shimmer animation. Defaults to `false`.
	 */
	isShimmering?: boolean;
	/**
	 * The label of the icon that is loading. Pass the same `label` as the icon, so assistive
	 * technology announces it while the icon loads. Leave it empty for decorative icons.
	 */
	label?: string;
	size?: IconSize;
	testId?: string;
};

/**
 * A visible pending state with the same dimensions as an `@atlaskit/icon` core icon.
 */
export function IconSkeleton({
	isShimmering = false,
	label,
	size = 'medium',
	testId,
}: IconSkeletonProps): React.JSX.Element {
	const dimension = sizeInPixels[size];

	const skeleton = (
		<Skeleton
			borderRadius={token('radius.xsmall')}
			height={dimension}
			isShimmering={isShimmering}
			testId={testId ? `${testId}--loading` : undefined}
			width={dimension}
		/>
	);

	return label ? (
		<div aria-label={label} role="img">
			{skeleton}
		</div>
	) : (
		skeleton
	);
}
