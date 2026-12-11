import React, { useState } from 'react';

import Banner from '@atlaskit/banner/banner';
import Button from '@atlaskit/button/default/button';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import EditIcon from '@atlaskit/icon/core/edit';
import StatusWarningIcon from '@atlaskit/icon/core/status-warning';
import type { LozengeProps } from '@atlaskit/lozenge/lozenge';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { components } from '@atlaskit/react-select/components';
import Select from '@atlaskit/select/default';
import type { MenuProps, OptionProps, ValueType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

interface Option {
	label: string;
	value: string;
	appearance?: LozengeProps['appearance'];
}

const options: Option[] = [
	{ label: 'Blocked', value: 'blocked' },
	{ label: 'Gathering Interest', value: 'gathering' },
	{ label: 'Long-term Backlog', value: 'long-term' },
	{ label: 'To Do', value: 'to-do' },
	{ label: 'Reviewing/ QA Demo', value: 'reviewing', appearance: 'inprogress' },
	{ label: 'Done', value: 'done', appearance: 'success' },
];

const styles = cssMap({
	pressable: {
		backgroundColor: token('color.background.neutral.subtle'),
	},
	box: {
		width: '400px',
	},
	footer: {
		borderBlockStartWidth: token('border.width'),
		borderBlockStartColor: token('color.border'),
		borderBlockStartStyle: 'solid',
	},
});

/**
 * NOTE this is not declared inline with the Select
 * If you declare inline you'll have issues with refs
 */
const CustomOption = ({ children, ...props }: OptionProps<Option>) => {
	const appearance = props.data.appearance ? props.data.appearance : 'default';
	return (
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		<components.Option {...props}>
			<Inline alignBlock="center" spread="space-between" role="group">
				<Pressable xcss={styles.pressable}>
					<Lozenge appearance={appearance}>{children}</Lozenge>
				</Pressable>
				<IconButton
					appearance="subtle"
					spacing="compact"
					icon={EditIcon}
					label={`Edit ${children} status`}
				/>
			</Inline>
		</components.Option>
	);
};

const CustomMenu = (props: MenuProps<Option>) => {
	return (
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		<components.Menu {...props}>
			<Stack>
				{props.children}
				<Inline xcss={styles.footer}>
					<Button appearance="subtle">Create status</Button>
				</Inline>
			</Stack>
		</components.Menu>
	);
};

export default (): React.JSX.Element => {
	const [value, setValue] = useState<ValueType<Option>>();
	return (
		<Stack space="space.400">
			<Banner>
				<StatusWarningIcon label="" />
				<Text>
					This is a basic test for rendering generic list semantics. Keyboard interaction is not
					provided.
				</Text>
			</Banner>
			<Inline alignInline="center">
				<Stack xcss={styles.box}>
					<Label htmlFor="status">Status</Label>
					<Select<Option>
						value={value}
						onChange={(val) => setValue(val)}
						inputId="status"
						components={{
							Option: CustomOption,
							Menu: CustomMenu,
						}}
						label="Status"
						menuIsOpen
						options={options}
						isClearable
						clearControlLabel="Clear status"
						UNSAFE_is_experimental_generic
					/>
				</Stack>
			</Inline>
		</Stack>
	);
};
