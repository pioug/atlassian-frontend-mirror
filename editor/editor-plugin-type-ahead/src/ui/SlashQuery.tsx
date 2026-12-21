/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	query: {
		display: 'inline-flex',
		alignItems: 'baseline',
		boxSizing: 'border-box',
		maxWidth: '100%',
		paddingInline: token('space.050'),
		backgroundColor: token('color.background.neutral'),
		borderRadius: token('radius.small'),
		verticalAlign: 'baseline',
	},
	field: {
		marginInlineStart: token('space.025'),
		display: 'inline-grid',
		gridTemplateColumns: 'minmax(0, 1fr)',
		alignItems: 'baseline',
		minWidth: 0,
	},
	layer: {
		gridArea: '1 / 1',
		justifySelf: 'start',
		minWidth: 0,
		overflowWrap: 'anywhere',
	},
	placeholder: {
		gridArea: '1 / 1',
		color: token('color.text.subtle'),
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
		pointerEvents: 'none',
		userSelect: 'none',
		'&::before': {
			content: 'attr(data-placeholder)',
		},
	},
});

export const SlashQuery = ({
	children,
	isEmpty,
	placeholder,
	prefix,
}: {
	children: ReactNode;
	isEmpty: boolean;
	placeholder: string;
	prefix: string;
}): ReactElement => {
	const previewRef = useRef<HTMLSpanElement>(null);

	useLayoutEffect(() => {
		const preview = previewRef.current;
		const block = preview?.closest('p, h1, h2, h3, h4, h5, h6');
		const mark = preview?.closest('[data-type-ahead-query]');
		if (!preview || !mark || !block?.closest('td, th')) {
			return;
		}

		const before = block.ownerDocument.createRange();
		before.selectNodeContents(block);
		const after = before.cloneRange();
		before.setEndBefore(mark);
		after.setStartAfter(mark);
		const fitToLine = () => {
			preview.style.maxWidth = '0px';
			const query = mark.getBoundingClientRect();
			// Count free space on both sides. A right-aligned line grows to the left,
			// and a centred line grows in both directions.
			let left = query.left;
			let right = query.right;
			const surroundingText = [
				...Array.from(before.getClientRects()),
				...Array.from(after.getClientRects()),
			];
			for (const rect of surroundingText) {
				if (rect.top < query.bottom && rect.bottom > query.top) {
					left = Math.min(left, rect.left);
					right = Math.max(right, rect.right);
				}
			}
			const available = block.getBoundingClientRect().width - (right - left);
			preview.style.maxWidth = `${Math.max(0, Math.floor(available))}px`;
		};
		fitToLine();
		const observer = new ResizeObserver(fitToLine);
		observer.observe(block);
		return () => observer.disconnect();
	}, [isEmpty]);

	return (
		<span css={styles.query} data-testid="slash-query">
			{prefix}
			<span css={styles.field}>
				<span css={styles.layer}>{children}</span>
				{isEmpty && (
					<span
						ref={previewRef}
						aria-hidden="true"
						contentEditable={false}
						css={styles.placeholder}
						data-placeholder={placeholder}
						data-testid="slash-query-placeholder"
					/>
				)}
			</span>
		</span>
	);
};
