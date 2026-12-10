/**
 * @jsxRuntime classic
 * @jsx jsx
 */
// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- jsx required at runtime for @jsxRuntime classic
import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

// Six 48px rows fill the popup's 380px maximum height, so the popup does not grow when a
// typical blank-query list (People and Agents sections) replaces the skeleton.
const ROW_COUNT = 6;

const rowStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: token('space.150'),
	height: '48px',
	paddingInline: token('space.150'),
	boxSizing: 'border-box',
});

const avatarStyles = css({
	flexShrink: 0,
	width: '32px',
	height: '32px',
	borderRadius: token('radius.full'),
	backgroundColor: token('color.skeleton'),
});

const textStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.075'),
});

const lineStyles = css({
	height: '10px',
	borderRadius: token('radius.small'),
	backgroundColor: token('color.skeleton'),
});

const nameLineStyles = css({ width: '160px' });
const detailLineStyles = css({ width: '110px' });

/**
 * Placeholder rows shown while the first suggestions for a query load. Hidden from assistive
 * technology: `InputQuery` announces the loading state instead.
 */
export const TypeAheadLoadingSkeleton = (): jsx.JSX.Element => (
	<div aria-hidden="true" data-testid="typeahead-loading-skeleton">
		{Array.from({ length: ROW_COUNT }, (_, row) => (
			<div key={row} css={rowStyles}>
				<div css={avatarStyles} />
				<div css={textStyles}>
					<div css={[lineStyles, nameLineStyles]} />
					<div css={[lineStyles, detailLineStyles]} />
				</div>
			</div>
		))}
	</div>
);
