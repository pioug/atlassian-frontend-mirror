import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { MediaClientProvider } from '@atlaskit/media-client-react/media-client-provider';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import { svgFileIds } from '@atlaskit/media-client/test-helpers/example-media-items';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { generateItemWithBinaries } from '@atlaskit/media-test-data/items-with-binaries';
import {
	InsetViewerToggle,
	useInsetViewerExtensions,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { createStorybookMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';
import Select from '@atlaskit/select/default';

import { CenteredForm } from '../example-helpers/centeredForm';
import { ToggleBox, useSelectOptions, delayApiResponses } from '../example-helpers/svg';
import { MediaViewer } from '../src';
import { useCreateMockedMediaClientProviderWithBinaries } from '../src/__tests__/unit/newgen/utils/mockedMediaClientProvider/_MockedMediaClientProviderWithBinaries';

const dummyMediaClientConfig = {} as MediaClientConfig;

const Example = ({
	identifiers,
	fileKeys,
}: {
	identifiers: FileIdentifier[];
	fileKeys: string[];
}) => {
	const insetViewerExtensions = useInsetViewerExtensions();
	const [isOpen, setIsOpen] = useState(false);
	const { options, defaultOption, identifier, setIdentifier } = useSelectOptions(
		identifiers,
		fileKeys,
	);

	return (
		<>
			<Select
				inputId="single-select-example"
				classNamePrefix="react-select"
				defaultValue={defaultOption}
				options={options}
				placeholder="Choose a sample"
				onChange={(evt) => {
					evt?.value && setIdentifier(evt.value);
				}}
			/>
			<br />
			<Button onClick={() => setIsOpen(true)} appearance="primary">
				Open Media Viewer
			</Button>
			{isOpen && (
				<MediaViewer
					extensions={insetViewerExtensions}
					mediaClientConfig={dummyMediaClientConfig}
					selectedItem={identifier}
					items={identifiers}
					collectionName={''}
					onClose={() => setIsOpen(false)}
				/>
			)}
		</>
	);
};

const { svgCar, svgOpenWeb, svgAjDigitalCamera, svgAtom } = generateItemWithBinaries.svg;
const generators = [svgAjDigitalCamera(), svgCar(), svgAtom(), svgOpenWeb()];

const MockedProvider = () => {
	const fileKeys = ['AjDigitalCamera', 'car', 'Atom', 'OpenWeb'];
	const { MockedMediaClientProvider, mediaApi, identifiers } =
		useCreateMockedMediaClientProviderWithBinaries({ initialItems: generators });

	if (identifiers.length === 0) {
		return <div>Preparing Media State</div>;
	}

	delayApiResponses(mediaApi, { getItems: 2000, getFileBinary: 2000 });

	return (
		<MockedMediaClientProvider>
			<Example identifiers={identifiers} fileKeys={fileKeys} />
		</MockedMediaClientProvider>
	);
};

const BackendProvider = () => {
	const mediaClientConfig = createStorybookMediaClientConfig();
	const identifiers = Object.values(svgFileIds);
	const fileKeys = Object.keys(svgFileIds);

	return (
		<MediaClientProvider clientConfig={mediaClientConfig}>
			<Example identifiers={identifiers} fileKeys={fileKeys} />
		</MediaClientProvider>
	);
};

export default function (): React.JSX.Element {
	const [reloadKey, setReloadkey] = useState(0);
	const [useMockedAPI, setUseMockedAPI] = useState(false);

	return (
		<CenteredForm>
			<ToggleBox
				label="Use mocked api"
				isChecked={useMockedAPI}
				onChange={(v) => {
					setReloadkey(reloadKey + 1);
					setUseMockedAPI(v);
				}}
				centered
			/>
			<InsetViewerToggle />
			<br />
			{useMockedAPI ? (
				<MockedProvider key={`${reloadKey}`} />
			) : (
				<BackendProvider key={`${reloadKey}`} />
			)}
		</CenteredForm>
	);
}
