/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';

import { withWaitForItem } from '@atlaskit/link-test-helpers/with-wait-for-item';
import { token } from '@atlaskit/tokens';

import { HoverableContainer } from '../../examples-helpers/hoverableContainer';
import EmptyState from '../../src/ui/issue-like-table/empty-state';

const layoutStyles = cssMap({
	container: {
		maxHeight: 590,
		paddingTop: token('space.100'),
		paddingRight: token('space.100'),
		paddingBottom: token('space.100'),
		paddingLeft: token('space.100'),
	},
});

export default function Component(): React.JSX.Element {
	return (
		<div css={layoutStyles.container}>
			<HoverableContainer>
				<EmptyState />
			</HoverableContainer>
		</div>
	);
}

export const VREmptyStateHoverable: React.ComponentType<object> = withWaitForItem(Component, () => {
	return document.body.querySelector('[data-testid="examples-hoverable-container"]') !== null;
});
