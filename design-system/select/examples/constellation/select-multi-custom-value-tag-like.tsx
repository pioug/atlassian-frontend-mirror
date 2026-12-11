/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useId } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { HelperMessage } from '@atlaskit/form/helper-message';
import { Label } from '@atlaskit/form/label/default';
import { AtlassianIcon } from '@atlaskit/logo/atlassian-icon';
import Select from '@atlaskit/select/default';
import type { FormatOptionLabelMeta, OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

const staticStyles = cssMap({
	root: {
		paddingLeft: token('space.100'),
	},
});

const styles = cssMap({
	root: {
		display: 'flex',
		alignItems: 'center',
	},
});

const icon = <AtlassianIcon size="xxsmall" />;

const options: OptionType[] = [
	{ label: 'Adelaide', value: 'adelaide', elemBefore: icon },
	{ label: 'Brisbane', value: 'brisbane', elemBefore: icon },
	{ label: 'Canberra', value: 'canberra', elemBefore: icon },
	{ label: 'Darwin', value: 'darwin', elemBefore: icon },
	{ label: 'Hobart', value: 'hobart', elemBefore: icon },
	{ label: 'Melbourne', value: 'melbourne', elemBefore: icon },
	{ label: 'Perth', value: 'perth', elemBefore: icon },
	{ label: 'Sydney', value: 'sydney', elemBefore: icon },
];

const customJsx = (option: OptionType) => (
	<div css={styles.root}>
		<AtlassianIcon size="small" />
		<span css={staticStyles.root}>{option.label}</span>
	</div>
);

const formatOptionLabel = (option: OptionType, meta: FormatOptionLabelMeta<OptionType>) => {
	if (meta.context === 'value') {
		return option.label;
	}
	return customJsx(option);
};

const SelectMultiCustomValueTagLikeExample = (): React.JSX.Element => {
	const citiesHelperId = useId();

	return (
		<>
			<Label htmlFor="multi-select-custom-value-tag-like">
				Multi select with custom value (icon + label)
			</Label>
			<Select
				inputId="multi-select-custom-value-tag-like"
				formatOptionLabel={formatOptionLabel}
				options={options}
				isMulti
				aria-describedby={citiesHelperId}
			/>
			<div id={citiesHelperId}>
				<HelperMessage>Select cities...</HelperMessage>
			</div>
		</>
	);
};

export default SelectMultiCustomValueTagLikeExample;
