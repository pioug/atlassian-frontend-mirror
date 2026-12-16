import React, { useState } from 'react';

import { cssMap } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import labIconMetadata from '@atlaskit/icon-lab/metadata';
import { IconSkeleton } from '@atlaskit/icon-loader/icon-skeleton';
import { LoadableIcon } from '@atlaskit/icon-loader/loadable-icon';
import coreIconMetadata from '@atlaskit/icon/metadata-core';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import Select from '@atlaskit/select/default';

const styles = cssMap({ container: { maxWidth: '400px' } });

type IconOption = { label: string; value: string };

const toOptions = (metadata: Record<string, unknown>): IconOption[] =>
	Object.keys(metadata)
		.sort()
		.map((name) => ({ label: name, value: name }));

const groupedOptions = [
	{ label: '@atlaskit/icon', options: toOptions(coreIconMetadata) },
	{ label: '@atlaskit/icon-lab', options: toOptions(labIconMetadata) },
];

const initialOption =
	// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
	groupedOptions[0].options.find(({ value }) => value === 'work-item') ??
	// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
	groupedOptions[0].options[0];

export default function Basic(): React.JSX.Element {
	// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
	const [selected, setSelected] = useState<IconOption>(initialOption);

	return (
		<Stack space="space.300" xcss={styles.container}>
			<Inline alignBlock="center" space="space.100">
				<LoadableIcon
					name={selected.value}
					label=""
					loadingFallback={<IconSkeleton />}
					testId="loadable-icon"
				/>
				<Text weight="semibold">{selected.label}</Text>
			</Inline>
			<Stack space="space.100">
				<Label htmlFor="loadable-icon-name">Icon name</Label>
				<Select<IconOption>
					inputId="loadable-icon-name"
					isClearable={false}
					options={groupedOptions}
					value={selected}
					onChange={(option) => option && setSelected(option)}
				/>
			</Stack>
		</Stack>
	);
}
