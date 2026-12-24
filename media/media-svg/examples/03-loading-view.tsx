import React, { Fragment, useEffect, useMemo, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import type { MediaApi } from '@atlaskit/media-client/media-store/types';
import { generateItemWithBinaries } from '@atlaskit/media-test-data/items-with-binaries';
import type { ItemWithBinariesGenerator } from '@atlaskit/media-test-data/items-with-binaries/types';
import Select from '@atlaskit/select/default';

import MediaSvg from '../src/media-svg';
import { usePrepareMediaState } from '../src/media-svg/__tests__/utils/mockedMediaClientProvider/_usePrepareMediaState';
import { ControlsBox } from './helpers/controls';
import { DimensionsPicker } from './helpers/dimensionPicker';
import { SvgContainer } from './helpers/svgContainer';

const generatorsWithKeys: Array<[string, ItemWithBinariesGenerator]> = [
	['car', generateItemWithBinaries.svg.svgCar],
	['OpenWeb', generateItemWithBinaries.svg.svgOpenWeb],
];
const generators = generatorsWithKeys.map(([, generator]) => generator);

function Resizable({ identifiers }: { identifiers: FileIdentifier[] }) {
	const [reloadKey, setReloadkey] = useState(0);
	const [containerWidth, setContainerWidth] = useState<string | undefined>();
	const [containerHeight, setContainerHeight] = useState<string | undefined>();
	const [imageWidth, setImageWidth] = useState<string | undefined>();
	const [imageHeight, setImageHeight] = useState<string | undefined>();
	const defaultOption = useMemo(
		// @ts-expect-error - TS2532 - The example generator and identifier arrays share the indexed option.
		() => ({ label: generatorsWithKeys[0][0], value: identifiers[0] }),
		[identifiers],
	);
	// @ts-expect-error - TS2345 - The initialized example option contains the selected FileIdentifier.
	const [identifier, setIdentifier] = useState<FileIdentifier>(defaultOption.value);

	return (
		<Fragment>
			<ControlsBox>
				<DimensionsPicker
					onContainerWidth={setContainerWidth}
					onContainerHeight={setContainerHeight}
					onImageWidth={setImageWidth}
					onImageHeight={setImageHeight}
				/>
				<Select
					inputId="single-select-example"
					classNamePrefix="react-select"
					defaultValue={defaultOption}
					options={identifiers.map((identifier, index) => ({
						// @ts-expect-error - TS2532 - Each identifier maps to the matching generator label in this example.
						label: generatorsWithKeys[index][0],
						value: identifier,
					}))}
					placeholder="Choose a sample"
					onChange={(evt) => {
						evt?.value && setIdentifier(evt.value);
					}}
				/>
				<br />
				<Button
					appearance="primary"
					onClick={() => {
						setReloadkey(reloadKey + 1);
					}}
				>
					Reload
				</Button>
			</ControlsBox>
			<SvgContainer width={containerWidth} height={containerHeight}>
				<MediaSvg
					key={`${reloadKey}`}
					testId="media-svg"
					identifier={identifier}
					dimensions={{ width: imageWidth, height: imageHeight }}
				/>
			</SvgContainer>
		</Fragment>
	);
}

const delayBinaryLoad = (mediaApi: MediaApi, delay: number) => {
	const baseGetFileBinary = mediaApi.getFileBinary;
	mediaApi.getFileBinary = async (...args) => {
		await new Promise((resolve) => {
			setTimeout(resolve, delay);
		});
		return baseGetFileBinary(...args);
	};
};

export default function (): React.JSX.Element {
	const [{ MockedMediaClientProvider, mediaApi }, identifiers] = usePrepareMediaState(generators);

	useEffect(() => {
		delayBinaryLoad(mediaApi, 3000);
	}, [mediaApi]);

	if (identifiers.length === 0) {
		return <div>Preparing Media State</div>;
	}

	return (
		<MockedMediaClientProvider>
			<Resizable identifiers={identifiers} />
		</MockedMediaClientProvider>
	);
}
