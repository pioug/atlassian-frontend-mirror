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
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'flex-start',
		gap: token('space.400'),
		paddingBlock: token('space.1000'),
		paddingInline: token('space.1000'),
	},
	mark: {
		fill: token('color.chart.brand'),
	},
	edgeMarks: {
		position: 'fixed',
		insetBlockStart: token('space.0'),
		insetInlineStart: token('space.0'),
	},
});

// For `svg-trigger.spec.tsx`. The edge mark is at the viewport top, so its tooltip flips. The
// `<svg>` before it is drawn at half scale and has an HTML trigger in a `<foreignObject>`.
export default function TestingSvgTrigger(): ReactNode {
	return (
		<div css={styles.wrapper}>
			<button type="button" data-testid="before-marks">
				Before the marks
			</button>
			<svg width={400} height={200} role="group" aria-label="Marks">
				<Tooltip tag="g" content="Top tooltip" position="top" delay={0} testId="svg-top">
					<circle
						cx={100}
						cy={100}
						r={12}
						css={styles.mark}
						role="button"
						tabIndex={0}
						aria-label="Top mark"
						data-testid="mark-top"
					/>
				</Tooltip>
				<Tooltip tag="g" content="Mouse tooltip" position="mouse" delay={0} testId="svg-mouse">
					<circle
						cx={300}
						cy={100}
						r={12}
						css={styles.mark}
						role="button"
						tabIndex={0}
						aria-label="Mouse mark"
						data-testid="mark-mouse"
					/>
				</Tooltip>
				<g>
					<Tooltip tag="svg" content="Nested svg tooltip" delay={0} testId="svg-nested">
						<rect
							x={188}
							y={88}
							width={24}
							height={24}
							css={styles.mark}
							role="button"
							tabIndex={0}
							aria-label="Nested svg mark"
							data-testid="mark-nested"
						/>
					</Tooltip>
				</g>
			</svg>
			<svg width={400} height={100} viewBox="0 0 800 200" role="group" aria-label="Preview">
				<foreignObject x={0} y={0} width={800} height={200}>
					<Tooltip
						content="Foreign object tooltip"
						position="bottom"
						delay={0}
						testId="svg-foreign"
					>
						<button type="button" data-testid="trigger-foreign">
							Trigger in a foreignObject
						</button>
					</Tooltip>
				</foreignObject>
			</svg>
			<svg width={400} height={40} role="group" aria-label="Edge marks" css={styles.edgeMarks}>
				<Tooltip tag="g" content="Edge tooltip" position="top" delay={0} testId="svg-edge">
					<rect
						x={188}
						y={4}
						width={24}
						height={24}
						css={styles.mark}
						role="button"
						tabIndex={0}
						aria-label="Edge mark"
						data-testid="mark-edge"
					/>
				</Tooltip>
			</svg>
		</div>
	);
}
