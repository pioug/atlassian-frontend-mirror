/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { type ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';

type SlotLabelProps = {
	children: ReactNode;
	isSmall?: boolean;
};

const slotLabelStyles = cssMap({
	base: {
		textAlign: 'center',
	},
});

const SlotLabel = ({ children, isSmall = false }: SlotLabelProps): React.JSX.Element => {
	const Component = isSmall ? 'h4' : 'h3';
	return <Component css={slotLabelStyles.base}>{children}</Component>;
};

export default SlotLabel;
