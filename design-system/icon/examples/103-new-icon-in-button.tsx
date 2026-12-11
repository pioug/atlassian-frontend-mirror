/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import OldButton from '@atlaskit/button/button';
import Button from '@atlaskit/button/default/button';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import AddIcon from '../core/add';
import ChevronDownIcon from '../core/chevron-down';

const styles = cssMap({
	wrapper: {
		paddingBlockStart: token('space.200'),
		paddingInlineEnd: token('space.200'),
		paddingBlockEnd: token('space.200'),
		paddingInlineStart: token('space.200'),
	},
});

const IconSizeExample = (): React.JSX.Element => {
	return (
		<Stack space="space.200" alignInline="start" xcss={styles.wrapper}>
			<Heading size="small">Icon button examples</Heading>
			{[true, false].map((isSelected: boolean, i: number) => (
				<React.Fragment key={i}>
					<Heading size="xsmall">{isSelected ? 'Selected buttons' : 'Not selected'}</Heading>
					<Inline space="space.100" alignBlock="center">
						<OldButton
							isSelected={isSelected}
							iconBefore={<AddIcon label="" color="currentColor" />}
							iconAfter={<ChevronDownIcon label="" color="currentColor" size="small" />}
						>
							Button
						</OldButton>
						<OldButton
							isSelected={isSelected}
							iconBefore={<AddIcon label="" color="currentColor" />}
						>
							Button
						</OldButton>
						<OldButton
							isSelected={isSelected}
							iconBefore={<AddIcon label="add" spacing="spacious" color="currentColor" />}
						/>
						Old button, new icon
					</Inline>
					<Inline space="space.100" alignBlock="center">
						<Button
							isSelected={isSelected}
							iconBefore={AddIcon}
							iconAfter={(iconProps) => (
								<ChevronDownIcon {...iconProps} size="small" color="currentColor" />
							)}
						>
							Button
						</Button>
						<Button isSelected={isSelected} iconBefore={AddIcon}>
							Button
						</Button>
						<IconButton isSelected={isSelected} label="add" icon={AddIcon} />
						New button, new icon
					</Inline>
				</React.Fragment>
			))}
		</Stack>
	);
};

export default IconSizeExample;
