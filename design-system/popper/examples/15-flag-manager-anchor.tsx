/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useLayoutEffect, useState } from 'react';

import { cssMap, jsx } from '@compiled/react';

import { Popper } from '@atlaskit/popper/main';
import { Manager } from '@atlaskit/popper/manager';
import { Reference } from '@atlaskit/popper/reference';
import { token } from '@atlaskit/tokens';

/**
 * `<Manager>`, `<Reference>` and `<Popper>` mount in one commit. With the
 * top layer on, the popper must be anchored in that commit, like every
 * top-layer `Popover`. `MountCommitProbe` measures the popper in a layout
 * effect of the mount commit and shows the result in `mount-result`.
 *
 * "reference on B" moves the `<Reference>` ref from anchor A to anchor B
 * while the popper stays open, and the popper must move to B.
 */
const styles = cssMap({
	root: {
		paddingBlock: token('space.200'),
		paddingInline: token('space.200'),
	},
	// The anchors sit away from the start edge. A popper that is not anchored
	// stays at its place in the document, at the start edge, so the two
	// positions cannot be confused.
	anchors: {
		display: 'flex',
		gap: token('space.800'),
		marginBlockStart: token('space.200'),
		paddingInlineStart: token('space.1000'),
	},
	anchor: {
		display: 'inline-block',
		paddingBlock: token('space.075'),
		paddingInline: token('space.150'),
		backgroundColor: token('color.background.neutral'),
		borderColor: token('color.border'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
		borderRadius: token('radius.small'),
	},
	surface: {
		backgroundColor: token('color.background.neutral.bold'),
		color: token('color.text.inverse'),
		paddingBlock: token('space.075'),
		paddingInline: token('space.150'),
		borderRadius: token('radius.small'),
		font: token('font.body.small'),
	},
	result: {
		display: 'block',
		marginBlockStart: token('space.1000'),
	},
});

type TMountResult = {
	popper: { x: number; y: number };
	anchor: { x: number; bottom: number };
};

/**
 * Rendered after `<Popper>`, so its layout effect runs after the layout
 * effects of the popper in the same commit. The effect runs once, in the
 * commit that mounts the example.
 */
function MountCommitProbe(): React.JSX.Element {
	const [result, setResult] = useState<TMountResult | null>(null);

	useLayoutEffect(() => {
		const popper = document.querySelector('[data-testid="popper"]');
		const anchor = document.querySelector('[data-testid="anchor-a"]');
		if (!popper || !anchor) {
			return;
		}
		const popperRect = popper.getBoundingClientRect();
		const anchorRect = anchor.getBoundingClientRect();
		setResult({
			popper: { x: popperRect.left, y: popperRect.top },
			anchor: { x: anchorRect.left, bottom: anchorRect.bottom },
		});
	}, []);

	return (
		<output data-testid="mount-result" css={styles.result}>
			{result ? JSON.stringify(result) : 'pending'}
		</output>
	);
}

export default function FlagManagerAnchor(): React.JSX.Element {
	const [isOnB, setIsOnB] = useState(false);

	return (
		<div css={styles.root}>
			<button type="button" data-testid="reference-on-b" onClick={() => setIsOnB(true)}>
				reference on B
			</button>
			<Manager>
				<Reference>
					{({ ref }) => (
						<div css={styles.anchors}>
							<span ref={isOnB ? undefined : ref} data-testid="anchor-a" css={styles.anchor}>
								anchor A
							</span>
							<span ref={isOnB ? ref : undefined} data-testid="anchor-b" css={styles.anchor}>
								anchor B
							</span>
						</div>
					)}
				</Reference>
				<Popper placement="bottom-start">
					{({ ref, style }) => (
						<div ref={ref} data-testid="popper" css={styles.surface} style={style}>
							attached popover
						</div>
					)}
				</Popper>
				<MountCommitProbe />
			</Manager>
		</div>
	);
}
