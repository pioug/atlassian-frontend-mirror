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
import type { OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

const staticStyles = cssMap({
	root: {
		paddingLeft: token('space.025'),
		font: token('font.body.small'),
	},
});

const styles = cssMap({
	root: {
		display: 'flex',
		alignItems: 'center',
	},
});

const customValueOptions: OptionType[] = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
	{ label: 'Canberra', value: 'canberra' },
	{ label: 'Darwin', value: 'darwin' },
	{ label: 'Hobart', value: 'hobart' },
	{ label: 'Melbourne', value: 'melbourne' },
	{ label: 'Perth', value: 'perth' },
	{ label: 'Sydney', value: 'sydney' },
];

const colorOptions: OptionType[] = [
	{ label: 'Red', value: 'red', color: 'red' },
	{ label: 'Yellow', value: 'yellow', color: 'yellow' },
	{ label: 'Green', value: 'green', color: 'green' },
	{ label: 'Blue', value: 'blue', color: 'blue' },
	{ label: 'Default', value: 'default', color: 'gray' },
	{ label: 'Purple', value: 'purple', color: 'purple' },
	{ label: 'Teal', value: 'teal', color: 'teal' },
];

/**
 * Custom JSX is returned for selected values so the visual uplift uses the tag-like path.
 */
const customJsx = (option: OptionType) => (
	<div css={styles.root}>
		<AtlassianIcon size="xsmall" />
		<span css={staticStyles.root}>{option.label}</span>
	</div>
);

const formatOptionLabel = (option: OptionType) => customJsx(option);
const plainFormatOptionLabel = (option: OptionType) => option.label;

const SelectMultiCustomValueTagLikeExample = (): React.JSX.Element => {
	const citiesHelperId = useId();
	const statusesHelperId = useId();

	return (
		<>
			<Label htmlFor="multi-select-custom-value">
				Multi select with custom value (icon + label)
			</Label>
			<Select
				inputId="multi-select-custom-value"
				formatOptionLabel={formatOptionLabel}
				options={customValueOptions}
				isMulti
				aria-describedby={citiesHelperId}
			/>
			<div id={citiesHelperId}>
				<HelperMessage>Select cities...</HelperMessage>
			</div>

			<Label htmlFor="multi-select-colors">Multi select with colored tags</Label>
			<Select
				inputId="multi-select-colors"
				formatOptionLabel={plainFormatOptionLabel}
				options={colorOptions}
				isMulti
				aria-describedby={statusesHelperId}
			/>
			<div id={statusesHelperId}>
				<HelperMessage>Select statuses...</HelperMessage>
			</div>
		</>
	);
};

export default SelectMultiCustomValueTagLikeExample;
