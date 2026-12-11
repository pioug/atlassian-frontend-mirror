/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ComponentType, type FC, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import IconTile from '@atlaskit/icon/icon-tile';
import type coreIconMetadata from '@atlaskit/icon/metadata-core';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

const styles = cssMap({
	pressable: {
		borderRadius: token('radius.small'),
		color: token('color.text'),
		width: '6rem',
		paddingBlockStart: token('space.200'),
		paddingBlockEnd: token('space.200'),
		paddingInlineStart: token('space.050'),
		paddingInlineEnd: token('space.050'),
		backgroundColor: token('color.background.neutral.subtle'),
		'&:hover': {
			backgroundColor: token('color.background.neutral.subtle.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.subtle.pressed'),
		},
	},
	iconText: {
		overflowWrap: 'break-word',
		height: '2rem',
	},
});

export type IconExplorerCellProps = {
	// eslint-disable-next-line @repo/internal/react/consistent-props-definitions
	component: ComponentType<any>;
	isNamedImport?: boolean;
} & (typeof coreIconMetadata)[string];

const IconExplorerCell: FC<IconExplorerCellProps> = ({
	component: Icon,
	componentName,
	package: packageName,
	isNamedImport,
	categorization,
	team,
	usage,
}) => {
	const inputEl = useRef<HTMLInputElement>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const closeModal = () => setIsModalOpen(false);
	const openModal = () => setIsModalOpen(true);
	const copyToClipboard = () => {
		if (!isModalOpen || !inputEl) {
			return;
		}

		try {
			inputEl.current!.select();
			const wasCopied = document.execCommand('copy');

			if (!wasCopied) {
				throw new Error();
			}
		} catch {
			console.error('Unable to copy text');
		}
	};

	const importStatement = isNamedImport
		? `import { ${componentName} } from '${packageName}';`
		: `import ${componentName} from '${packageName}';`;

	const metadata: { [index: string]: string } = {
		Category: categorization || 'TBD',
		'Owning team': team || 'TBD',
		'Recommended usage': usage || '',
	};

	const modal = (
		<Modal onClose={closeModal}>
			<ModalHeader hasCloseButton>
				<Inline space="space.100" alignBlock="center">
					<IconTile label={componentName} appearance={'blue'} icon={Icon} size="medium" />
					<ModalTitle>{componentName}</ModalTitle>
				</Inline>
			</ModalHeader>
			<ModalBody>
				<Stack space="space.200">
					<Stack space="space.050">
						{Object.entries(metadata).map(([key, value]) => {
							return (
								<Inline space="space.050" rowSpace="space.0" shouldWrap={true} key={key}>
									<Text weight="semibold">{key}:</Text>
									{value}
								</Inline>
							);
						})}
					</Stack>
					{/* eslint-disable-next-line @atlaskit/design-system/no-readonly-or-disabled-inputs */}
					<Textfield
						isReadOnly
						value={importStatement}
						ref={inputEl}
						onClick={(e) => {
							e.currentTarget.select();
						}}
					/>
				</Stack>
			</ModalBody>
			<ModalFooter>
				<Button onClick={closeModal} appearance="subtle">
					Close
				</Button>
				<Button onClick={copyToClipboard} appearance="primary">
					Copy
				</Button>
			</ModalFooter>
		</Modal>
	);

	const splitIconName = packageName.split('/').at(-1)?.split('-').join(' ') || '';
	const splitIconNameCapitalized = splitIconName.charAt(0).toUpperCase() + splitIconName?.slice(1);

	const ExampleIcon = () => <Icon label={componentName} />;
	return (
		<Box padding="space.050">
			<Tooltip content={componentName}>
				<Pressable xcss={styles.pressable} onClick={openModal}>
					<Stack space="space.100">
						<ExampleIcon />
						<Box xcss={styles.iconText}>
							<Text size="small">{splitIconNameCapitalized}</Text>
						</Box>
					</Stack>
				</Pressable>
			</Tooltip>
			<ModalTransition>{isModalOpen ? modal : null}</ModalTransition>
		</Box>
	);
};

export default IconExplorerCell;
