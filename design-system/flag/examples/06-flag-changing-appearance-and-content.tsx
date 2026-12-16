/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactElement, type SyntheticEvent, useState } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import Flag from '@atlaskit/flag/flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import { AppearanceArray, type AppearanceTypes } from '@atlaskit/flag/types';
import Error from '@atlaskit/icon/core/status-error';
import Tick from '@atlaskit/icon/core/status-success';
import Warning from '@atlaskit/icon/core/status-warning';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import { Text } from '@atlaskit/primitives/compiled/text';
import RadioGroup from '@atlaskit/radio/radio-group';
import Spinner from '@atlaskit/spinner/spinner';
import { token } from '@atlaskit/tokens';

const iconSpacingStyles = cssMap({
	space050: {
		paddingBlock: token('space.050'),
		paddingInline: token('space.050'),
	},
});

type Appearances<Keys extends AppearanceTypes> = {
	[K in Keys]: { description?: string; title: string; actions?: any[] };
};

const styles = cssMap({
	infoWrapper: {
		width: '2rem',
		height: '2rem',
	},
});

const appearances: Appearances<AppearanceTypes> = {
	normal: {
		description: 'We cannot log in at the moment, please try again soon.',
		title: 'Welcome to the jungle',
	},
	error: {
		description: 'You need to take action, something has gone terribly wrong!',
		title: 'We are having issues',
	},
	info: {
		title: 'Connecting...',
	},
	success: {
		title: 'Connected',
	},
	warning: {
		title: 'Trying again...',
		actions: [{ content: 'Good luck!', onClick: noop }],
	},
};

const appearanceTypes = AppearanceArray;

const appearanceOptions = appearanceTypes.map((appearance) => {
	return {
		label: appearance,
		name: appearance,
		value: appearance,
	};
});

const iconMap = (key: string) => {
	const icons: { [key: string]: ReactElement } = {
		normal: (
			<Flex xcss={iconSpacingStyles.space050}>
				<Tick label="Success" color={token('color.icon.success')} />
			</Flex>
		),
		info: (
			<Box xcss={styles.infoWrapper}>
				<Spinner size="small" appearance="invert" />
			</Box>
		),
		success: (
			<Flex xcss={iconSpacingStyles.space050}>
				<Tick label="Success" />
			</Flex>
		),
		warning: (
			<Flex xcss={iconSpacingStyles.space050}>
				<Warning label="Warning" />
			</Flex>
		),
		error: (
			<Flex xcss={iconSpacingStyles.space050}>
				<Error label="Error" />
			</Flex>
		),
	};

	return key ? icons[key] : icons;
};

const getIcon = (key: string) => {
	return iconMap(key) as ReactElement;
};

const ConnectionDemo = (): JSX.Element => {
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	const [appearance, setAppearance] = useState<AppearanceTypes>(appearanceTypes[0]);

	return (
		<Box>
			<FlagGroup>
				<Flag
					appearance={appearance}
					icon={getIcon(appearance)}
					title={appearances[appearance].title}
					description={appearances[appearance].description}
					actions={appearances[appearance].actions}
					id="fake-flag"
				/>
			</FlagGroup>
			<Text as="p">This story shows the transition between various flag appearances.</Text>
			<RadioGroup
				options={appearanceOptions}
				onChange={(e: SyntheticEvent<HTMLInputElement>) => {
					setAppearance(e.currentTarget.value as AppearanceTypes);
				}}
				defaultValue={appearanceTypes[0]}
			/>
		</Box>
	);
};

export default ConnectionDemo;
