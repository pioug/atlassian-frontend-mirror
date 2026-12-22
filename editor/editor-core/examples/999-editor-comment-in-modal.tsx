/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { JSX } from 'react';
import { useState } from 'react';

import { getDocument } from '@atlaskit/browser-apis';
import Button from '@atlaskit/button/default/button';
import { css, jsx } from '@atlaskit/css';
import { getMockEmojis } from '@atlaskit/editor-test-helpers/mock-emojis';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { token } from '@atlaskit/tokens';
import { currentUser, getEmojiProvider } from '@atlaskit/util-data-test/get-emoji-provider';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';

import { Editor } from '../src';

const bodyStyles = css({
	display: 'flex',
	marginTop: token('space.400'),
	justifyContent: 'center',
	alignItems: 'center',
});

const emojiProvider = getEmojiProvider({ currentUser }, getMockEmojis);
const mentionProvider = Promise.resolve(mentionResourceProvider);

// The panel’s floating toolbar must mount inside the modal for its emoji button to be interactive.
// Keep the default example mounted to the body to exercise popup consumers that override the mount.
function ExampleEditor({ newToolbar = false }: { newToolbar?: boolean }) {
	return (
		<Editor
			appearance="comment"
			allowDate
			allowPanel={newToolbar ? { allowCustomPanel: true, allowCustomPanelEdit: true } : undefined}
			initialPluginConfiguration={
				newToolbar ? { toolbarPlugin: { enableNewToolbarExperience: true } } : undefined
			}
			allowStatus
			quickInsert
			emojiProvider={emojiProvider}
			mentionProvider={mentionProvider}
			popupsMountPoint={newToolbar ? undefined : getDocument()?.body}
		/>
	);
}

export default (): JSX.Element => {
	const [toolbar, setToolbar] = useState<'default' | 'new'>();
	const closeModal = () => setToolbar(undefined);

	return (
		<div css={bodyStyles}>
			{!toolbar && <ExampleEditor />}
			<Button appearance="primary" onClick={() => setToolbar('default')}>
				Open modal
			</Button>

			{toolbar !== 'default' && (
				<Button onClick={() => setToolbar('new')}>Open with new toolbar</Button>
			)}
			<ModalTransition>
				{toolbar && (
					<Modal onClose={closeModal} width="large">
						<ModalHeader hasCloseButton>
							<ModalTitle>Editor inside Modal</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<ExampleEditor newToolbar={toolbar === 'new'} />
						</ModalBody>
						<ModalFooter>
							<Button appearance="subtle" onClick={closeModal}>
								Cancel
							</Button>
							<Button appearance="primary" onClick={closeModal} autoFocus>
								Duplicate
							</Button>
						</ModalFooter>
					</Modal>
				)}
			</ModalTransition>
		</div>
	);
};
