/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import { AtlassianIcon } from '@atlaskit/logo/atlassian-icon';
import Select from '@atlaskit/select/default';
import type { FormatOptionLabelMeta, OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

const staticStyles = cssMap({
	root: {
		paddingLeft: token('space.100'),
		paddingBottom: 0,
	},
});

const styles = cssMap({
	root: {
		display: 'flex',
		alignItems: 'center',
	},
});

const formatOptionLabel = (option: OptionType, { context }: FormatOptionLabelMeta<OptionType>) => {
	if (context === 'menu') {
		return (
			<div css={styles.root}>
				<AtlassianIcon size="small" />
				<span css={staticStyles.root}>{option.label}</span>
			</div>
		);
	}
	return option.label;
};
const ElementBeforeExample = (): React.JSX.Element => (
	<>
		<Label htmlFor="element-before-example">Which city do you live in?</Label>
		<Select
			inputId="element-before-example"
			formatOptionLabel={formatOptionLabel}
			options={[
				{ label: 'Adelaide', value: 'adelaide' },
				{ label: 'Brisbane', value: 'brisbane' },
				{ label: 'Canberra', value: 'canberra' },
				{ label: 'Darwin', value: 'darwin' },
				{ label: 'Hobart', value: 'hobart' },
				{ label: 'Melbourne', value: 'melbourne' },
				{ label: 'Perth', value: 'perth' },
				{ label: 'Sydney', value: 'sydney' },
			]}
		/>
	</>
);

export default ElementBeforeExample;
