/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { type ComponentProps } from 'react';

import OldButton from '@atlaskit/button/button';
import Button from '@atlaskit/button/default/button';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import AddIcon from '../../core/add';
import ChevronDownIcon from '../../core/chevron-down';

const FFAddIcon = (props: ComponentProps<typeof AddIcon>) => (
	<AddIcon
		spacing="none"
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		{...props}
	/>
);

const FFChevronDownIcon = (props: ComponentProps<typeof AddIcon>) => (
	<ChevronDownIcon
		spacing="none"
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		{...props}
		size="small"
	/>
);

const styles = cssMap({
	wrapper: {
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
	},
});

const IconSizeExample = (): React.JSX.Element => {
	return (
		<>
			<Stack space="space.200" alignInline="start" xcss={styles.wrapper}>
				{[true, false].map((isSelected: boolean) => (
					<React.Fragment key={isSelected ? 'selected' : 'not-selected'}>
						<Heading size="xsmall">{isSelected ? 'Selected buttons' : 'Not selected'}</Heading>
						<Inline space="space.100" alignBlock="center">
							<OldButton
								iconBefore={<FFAddIcon label="" color="currentColor" />}
								iconAfter={<FFChevronDownIcon label="" color="currentColor" />}
								isSelected={isSelected}
							>
								Button
							</OldButton>
							<OldButton
								iconBefore={<FFAddIcon label="" color="currentColor" />}
								isSelected={isSelected}
							>
								Button
							</OldButton>
							<OldButton
								iconBefore={<FFAddIcon label="add" spacing="spacious" color="currentColor" />}
								isSelected={isSelected}
							/>
							Old button, new icon - with legacy fallback (feature flagged)
						</Inline>
						<Inline space="space.100" alignBlock="center">
							<Button iconBefore={FFAddIcon} iconAfter={FFChevronDownIcon} isSelected={isSelected}>
								Button
							</Button>
							<Button iconBefore={FFAddIcon} isSelected={isSelected}>
								Button
							</Button>
							<IconButton label="add" icon={FFAddIcon} isSelected={isSelected} />
							New button, new icon - with legacy fallback (feature flagged)
						</Inline>
						<Inline space="space.100" alignBlock="center">
							<OldButton
								iconBefore={<AddIcon label="" color="currentColor" />}
								iconAfter={<ChevronDownIcon label="" color="currentColor" size="small" />}
								isSelected={isSelected}
							>
								Button
							</OldButton>
							<OldButton
								iconBefore={<AddIcon label="" color="currentColor" />}
								isSelected={isSelected}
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
									<ChevronDownIcon {...iconProps} color="currentColor" size="small" />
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
		</>
	);
};

export default IconSizeExample;
