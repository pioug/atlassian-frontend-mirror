/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { cssMap, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import { Truncate } from '../src/Truncate';

const styles = cssMap({
	page: {
		display: 'flex',
		flexDirection: 'column',
		gap: token('space.100'),
		paddingTop: token('space.200'),
		paddingRight: token('space.200'),
		paddingBottom: token('space.200'),
		paddingLeft: token('space.200'),
	},
	// Wide enough that only the elided name is cut, so every split space is in view.
	name: {
		width: '320px',
		font: token('font.body'),
	},
	narrow: {
		width: '160px',
	},
});

// `startFixedChars` and `endFixedChars` put the split next to a space, the way the Jira attachment
// list splits a name before its last word and extension.
const names = [
	{ text: 'Jira product page', startFixedChars: 4, endFixedChars: 5 },
	{ text: 'Jira product page.pdf', startFixedChars: 4, endFixedChars: 8 },
	{ text: '  Jira  product page.pdf ', startFixedChars: 4, endFixedChars: 8 },
	{ text: 'Jira_product_page.pdf', startFixedChars: 4, endFixedChars: 8 },
	{ text: 'short.pdf', startFixedChars: 4, endFixedChars: 8 },
];

export default function VrTruncateSplitSpace(): JSX.Element {
	return (
		<div css={styles.page}>
			{names.map(({ text, startFixedChars, endFixedChars }) => (
				<div key={text} css={styles.name}>
					<Truncate text={text} startFixedChars={startFixedChars} endFixedChars={endFixedChars} />
				</div>
			))}
			<div css={[styles.name, styles.narrow]}>
				<Truncate
					text="A long file name elided before its last word.pdf"
					startFixedChars={4}
					endFixedChars={9}
				/>
			</div>
			<div css={styles.name} dir="rtl">
				<Truncate text="מסמך מוצר חדש.pdf" startFixedChars={4} endFixedChars={8} />
			</div>
		</div>
	);
}
