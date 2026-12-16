/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode } from 'react';

import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

const styles = cssMap({
	wrapper: {
		paddingBlock: token('space.1000'),
		paddingInline: token('space.1000'),
	},
	mark: {
		fill: token('color.chart.brand'),
	},
	content: {
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		width: '100%',
		height: '100%',
	},
});

/**
 * A tooltip on an SVG shape. The tooltip must sit on the mark, not in the
 * corner of the viewport.
 */
export function VrTooltipOnSvgMark(): ReactNode {
	return (
		<div css={styles.wrapper}>
			<svg width={400} height={200} role="group" aria-label="Marks">
				<Tooltip tag="g" content="Tooltip on a mark" position="bottom" delay={0}>
					<circle
						cx={200}
						cy={100}
						r={16}
						css={styles.mark}
						role="button"
						tabIndex={0}
						aria-label="Mark"
						data-testid="mark"
					/>
				</Tooltip>
			</svg>
		</div>
	);
}

/**
 * A tooltip on an HTML trigger inside an SVG `<foreignObject>`, drawn at three
 * quarters scale.
 */
export function VrTooltipInForeignObject(): ReactNode {
	return (
		<div css={styles.wrapper}>
			<svg width={480} height={240} viewBox="0 0 640 320" role="group" aria-label="Preview">
				<foreignObject x={0} y={0} width={640} height={320}>
					<div css={styles.content}>
						<Tooltip content="Tooltip in a foreignObject" position="bottom" delay={0}>
							<button type="button" data-testid="trigger">
								Trigger in an svg
							</button>
						</Tooltip>
					</div>
				</foreignObject>
			</svg>
		</div>
	);
}

// Each example file needs a default export.
export default function VrSvgTrigger(): ReactNode {
	return <VrTooltipOnSvgMark />;
}
