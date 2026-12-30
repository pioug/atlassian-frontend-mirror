/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { Fragment, useMemo } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import type { SkipLinkData } from '../../context/skip-links/types';
import { SkipLink } from './skip-link';
import { SkipLinksContent } from './skip-links-content';
import { SkipLinksPopup } from './skip-links-popup';

const styles = cssMap({
	root: {
		display: 'flex',
		flexDirection: 'column',
		position: 'fixed',
		gap: token('space.050'),
		paddingBlock: token('space.150'),
		paddingInline: token('space.150'),
		borderRadius: token('radius.small'),
		insetInlineStart: token('space.250'),
		insetBlockStart: token('space.250'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
		/**
		 * Hiding the element while it has no focus within
		 */
		zIndex: -1,
		opacity: 0,
		pointerEvents: 'none', // Prevent clicks just in case
		'&:focus-within': {
			// @ts-expect-error - should be over any other element
			// We _could_ explore using the popover API to guarantee this without z-index hacks
			// Alternatively, if all slots + portal container are separate stacking contexts, then `zIndex: 1` should be safe
			zIndex: 'calc(infinity)',
			opacity: 1,
			pointerEvents: 'auto',
		},
	},
	menuAppearance: {
		color: token('color.text'),
		gap: token('space.0'),
		paddingBlock: token('space.0'),
		paddingInline: token('space.0'),
		borderRadius: token('radius.large'),
		insetInlineStart: token('space.150'),
		insetBlockStart: token('space.150'),
	},
	skipLinkList: {
		display: 'flex',
		flexDirection: 'column',
		listStylePosition: 'outside',
		listStyleType: 'none',
		marginBlockStart: token('space.0'),
		paddingInlineStart: token('space.0'),
		gap: token('space.050'),
	},
});

/**
 * Keydown handler to hide the skip links when escape is pressed.
 *
 * TODO: consider removing this, it doesn't make a lot of sense.
 * The skip links look like a popup but in reality they aren't.
 * Even though we hide them when the user presses Escape, when
 * they press TAB it will reopen the list and move to the next one...
 *
 * One potential option is to use a tree walker to focus on the
 * next focusable element in the DOM (outside the skip links
 * container).
 */
const closeOnEscape = (event: React.KeyboardEvent) => {
	if (event.key !== 'Escape') {
		return;
	}

	const activeElement = document.activeElement;
	if (activeElement instanceof HTMLElement) {
		activeElement.blur();
	}
};

const assignIndex = (num: number, arr: number[]): number => {
	if (!arr.includes(num)) {
		return num;
	}
	return assignIndex(num + 1, arr);
};

/**
 * Sorts an array of skip links by list indexes.
 *
 * Skip links with custom list indexes are positioned first, followed by regular skip links,
 * which are automatically assigned available index positions to avoid conflicts.
 */
function sortSkipLinks(arr: Array<SkipLinkData>): Array<SkipLinkData> {
	const customLinks = arr.filter((link: SkipLinkData) => Number.isInteger(link.listIndex));
	if (customLinks.length === 0) {
		return arr;
	}

	const usedIndexes = customLinks.map((a) => a.listIndex) as number[];

	const regularLinksWithIndex = arr
		.filter((link) => link.listIndex === undefined)
		.map((link, index) => {
			const listIndex = assignIndex(index, usedIndexes);
			usedIndexes.push(listIndex);
			return {
				...link,
				listIndex,
			};
		});
	return [...customLinks, ...regularLinksWithIndex].sort((a, b) => a.listIndex! - b.listIndex!);
}

const isOnlyWhitespaceRegex = /^\s*$/;

/**
 * A container element for the skip links.
 *
 * The container element is always rendered in the DOM, but is only visible when
 * focus is within the container.
 *
 * The label is used as the heading of the skip links container. If the provided label is a string
 * comprised only of only whitespace (e.g. '' or ' '), the skip link heading element will be removed.
 *
 * The popup interaction requires both the skip-link accessibility gate and the menu placeholder gate.
 */
export function SkipLinksContainer({
	label,
	triggerLabel,
	testId,
	links,
}: {
	label: string;
	triggerLabel: string;
	testId?: string;
	links: Array<SkipLinkData>;
}): JSX.Element | null {
	const sortedLinks = useMemo(() => {
		return sortSkipLinks(links);
	}, [links]);

	if (sortedLinks.length === 0) {
		return null;
	}

	const isEmptyLabel = isOnlyWhitespaceRegex.test(label);

	if (
		// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
		fg('platform_dst_nav4_skip_link_menu_placeholder') &&
		fg('platform_dst_nav4_skip_link_a11y_1')
	) {
		return (
			<SkipLinksPopup
				label={label}
				triggerLabel={triggerLabel}
				testId={testId}
				links={sortedLinks}
			/>
		);
	}

	const skipLinks = sortedLinks.map(({ id, label, onBeforeNavigate, navigate }: SkipLinkData) => (
		<SkipLink key={id} id={id} onBeforeNavigate={onBeforeNavigate} navigate={navigate}>
			{label}
		</SkipLink>
	));

	return (
		// Capturing bubbled events, element itself is not interactive
		// eslint-disable-next-line @atlassian/a11y/no-static-element-interactions
		<div
			onKeyDown={closeOnEscape}
			css={[styles.root, fg('platform_dst_nav4_skip_link_a11y_1') && styles.menuAppearance]}
			data-testid={testId ? `${testId}--skip-links-container` : undefined}
		>
			{fg('platform_dst_nav4_skip_link_a11y_1') ? (
				<SkipLinksContent label={isEmptyLabel ? undefined : label} testId={testId}>
					{skipLinks}
				</SkipLinksContent>
			) : (
				<Fragment>
					{!isEmptyLabel && (
						<Text
							weight="bold"
							testId={testId ? `${testId}--skip-links-container--label` : undefined}
						>
							{label}
						</Text>
					)}
					<ol css={styles.skipLinkList}>{skipLinks}</ol>
				</Fragment>
			)}
		</div>
	);
}
