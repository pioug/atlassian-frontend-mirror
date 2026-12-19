import React from 'react';

import Button from '@atlaskit/button/default/button';
import type { Identifier } from '@atlaskit/media-client/identifier';
import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import {
	InsetViewerToggle,
	withInsetViewerExtensions,
	type WithInsetViewerExtensionsProps,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { createStorybookMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';

import { imageItem } from '../example-helpers';
import { MainWrapper } from '../example-helpers/MainWrapper';
import { MediaViewer } from '../src';

const mediaClientConfig = createStorybookMediaClientConfig();

export type State = {
	selectedItem?: Identifier;
	isModalOpen: boolean;
};

class ExampleBase extends React.Component<WithInsetViewerExtensionsProps, State> {
	state: State = { selectedItem: undefined, isModalOpen: true };
	setItem = (selectedItem: Identifier) => (): void => {
		this.setState({ selectedItem });
	};

	toggleModal = (): void => {
		this.setState({ isModalOpen: !this.state.isModalOpen });
	};

	render(): React.JSX.Element {
		const { isModalOpen } = this.state;

		return (
			<>
				{/* Above the example's content, which lays out side by side */}
				<InsetViewerToggle />
				<MainWrapper>
					<Button onClick={this.toggleModal}>Open Modal</Button>
					{isModalOpen && (
						<ModalDialog onClose={this.toggleModal}>
							<ModalHeader hasCloseButton>
								<ModalTitle>Example Modal Dialog</ModalTitle>
							</ModalHeader>
							<ModalBody>
								<p>MediaViewer should open on top of the modal dialog</p>
								<Button appearance="primary" onClick={this.setItem(imageItem)}>
									Open MediaViewer
								</Button>
							</ModalBody>
							<ModalFooter></ModalFooter>
						</ModalDialog>
					)}

					{this.state.selectedItem && (
						<MediaViewer
							extensions={this.props.insetViewerExtensions}
							mediaClientConfig={mediaClientConfig}
							selectedItem={this.state.selectedItem}
							items={[this.state.selectedItem]}
							collectionName={defaultCollectionName}
							onClose={() => this.setState({ selectedItem: undefined })}
						/>
					)}
				</MainWrapper>
			</>
		);
	}
}

const Example = withInsetViewerExtensions(ExampleBase);

export default (): React.JSX.Element => <Example />;
