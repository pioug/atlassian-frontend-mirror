/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';
import type { IntlShape } from 'react-intl';

import { token } from '@atlaskit/tokens';

import type { AttributeDetails } from './get-picker-details';
import { messages } from './messages';

const detailsStyles = css({
	display: 'grid',
	gridTemplateColumns: 'max-content minmax(0, 1fr)',
	columnGap: token('space.200'),
	rowGap: token('space.100'),
	width: 'min(16.5rem, 75vw)',
	color: token('color.text.subtle'),
});

export const PickerDetails = ({
	details,
	intl,
}: {
	details: AttributeDetails;
	intl: IntlShape;
}): JSX.Element => (
	<div css={detailsStyles}>
		<span>{intl.formatMessage(messages.location)}</span>
		<span>{details.location}</span>
		<span>{intl.formatMessage(messages.type)}</span>
		<span>{details.type}</span>
	</div>
);
