import React from 'react';

import type { Identifier } from '@atlaskit/media-client/identifier';
import { MediaClient } from '@atlaskit/media-client/media-client';
import { svgFileIds } from '@atlaskit/media-client/test-helpers/example-media-items';
import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import { externalImageIdentifier } from '@atlaskit/media-test-helpers/exampleMediaItems';
import { addGlobalEventEmitterListeners } from '@atlaskit/media-test-helpers/globalEventEmitterListeners';
import { I18NWrapper } from '@atlaskit/media-test-helpers/I18nWrapper';
import {
	InsetViewerToggle,
	withInsetViewerExtensions,
	type WithInsetViewerExtensionsProps,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { createStorybookMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';

import {
	archiveItem,
	audioItem,
	audioItemNoCover,
	docItem,
	bigDocItem,
	imageItem,
	emptyImage,
	largeImageItem,
	smallImageItem,
	unsupportedItem,
	videoHorizontalFileItem,
	videoItem,
	videoLargeFileItem,
	videoProcessingFailedItem,
	wideImageItem,
	verticalImageItem,
	videoSquareFileIdItem,
	zipItem,
	zipWithNestedFolderItem,
	zipItemMultipleFoldersAtRoot,
	zipItemLargeInnerFile,
	zipJiraArchiveItem,
	zipEncryptedItem,
	codeItem,
	emailItem,
	emailFailedItem,
} from '../example-helpers';
import { ButtonList, Group, MainWrapper } from '../example-helpers/MainWrapper';
import { NativeMediaPreview } from '../example-helpers/NativeMediaPreview';
import { MediaViewer } from '../src';
addGlobalEventEmitterListeners();

const mediaClientConfig = createStorybookMediaClientConfig();
const mediaClient = new MediaClient(mediaClientConfig);

export type State = {
	selectedIdentifier?: Identifier;
};

class ExampleBase extends React.Component<WithInsetViewerExtensionsProps, State> {
	state: State = { selectedIdentifier: undefined };

	setItem = (selectedIdentifier: Identifier) => (): void => {
		this.setState({ selectedIdentifier });
	};

	createItem = (identifier: Identifier, title: string): React.JSX.Element => {
		const onClick = this.setItem(identifier);

		return (
			<div>
				<h4>{title}</h4>
				<NativeMediaPreview identifier={identifier} mediaClient={mediaClient} onClick={onClick} />
			</div>
		);
	};

	render(): React.JSX.Element {
		const { selectedIdentifier } = this.state;

		return (
			<I18NWrapper controls={<InsetViewerToggle />}>
				<MainWrapper>
					<Group>
						<h2>Image</h2>
						<ButtonList>
							<li>{this.createItem(imageItem, 'Picture')}</li>
							<li>{this.createItem(smallImageItem, 'Icon')}</li>
							<li>{this.createItem(wideImageItem, 'Wide')}</li>
							<li>{this.createItem(verticalImageItem, 'Vertical')}</li>
							<li>{this.createItem(largeImageItem, 'Large')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Document</h2>
						<ButtonList>
							<li>{this.createItem(docItem, 'Normal')}</li>
							<li>{this.createItem(bigDocItem, 'Large')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Video</h2>
						<ButtonList>
							<li>{this.createItem(videoHorizontalFileItem, 'Horizontal')}</li>
							<li>{this.createItem(videoLargeFileItem, 'Large')}</li>
							<li>{this.createItem(videoItem, 'Normal')}</li>
							<li>{this.createItem(videoSquareFileIdItem, 'Square + SD')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Audio</h2>
						<ButtonList>
							<li>{this.createItem(audioItem, 'Normal')}</li>
							<li>{this.createItem(audioItemNoCover, 'Song without cover')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>External images</h2>
						<ButtonList>
							<li>{this.createItem(externalImageIdentifier, 'Atlassian logo')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Archives</h2>
						<ButtonList>
							<li>{this.createItem(zipItem, 'Zip with all types')}</li>
							<li>{this.createItem(zipWithNestedFolderItem, 'Zip with nested folders')}</li>
							<li>{this.createItem(zipItemMultipleFoldersAtRoot, 'Zip with folders at root')}</li>
							<li>{this.createItem(zipItemLargeInnerFile, 'Zip with large file')}</li>
							<li>{this.createItem(zipJiraArchiveItem, 'Jira zipped folder')}</li>
							<li>{this.createItem(zipEncryptedItem, 'Zip encrypted file')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Code item</h2>
						<ButtonList>
							<li>{this.createItem(codeItem, 'Normal')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Email item</h2>
						<ButtonList>
							<li>{this.createItem(emailItem, 'Normal')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>SVG</h2>
						<ButtonList>
							<li>{this.createItem(svgFileIds.ajDigitalCamera, 'Normal')}</li>
						</ButtonList>
						<ButtonList>
							<li>{this.createItem(svgFileIds.atom, 'Normal')}</li>
						</ButtonList>
						<ButtonList>
							<li>{this.createItem(svgFileIds.car, 'Normal')}</li>
						</ButtonList>
						<ButtonList>
							<li>{this.createItem(svgFileIds.openweb, 'Normal')}</li>
						</ButtonList>
					</Group>
					<Group>
						<h2>Errors</h2>
						<ButtonList>
							<li>{this.createItem(unsupportedItem, 'Unsupported item')}</li>
							<li>{this.createItem(emailFailedItem, 'Unsupported email item')}</li>
							<li>{this.createItem(archiveItem, 'Archive has no preview')}</li>
							<li>{this.createItem(videoProcessingFailedItem, 'Failed processing')}</li>
							<li>{this.createItem(emptyImage, 'Empty File (version: 0)')}</li>
						</ButtonList>
					</Group>
					{selectedIdentifier && (
						<MediaViewer
							extensions={this.props.insetViewerExtensions}
							mediaClientConfig={mediaClientConfig}
							selectedItem={selectedIdentifier}
							items={[selectedIdentifier]}
							collectionName={defaultCollectionName}
							onClose={() => this.setState({ selectedIdentifier: undefined })}
						/>
					)}
				</MainWrapper>
			</I18NWrapper>
		);
	}
}

const Example = withInsetViewerExtensions(ExampleBase);

export default (): React.JSX.Element => <Example />;
