/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { JSX } from 'react';
import { useCallback, useState } from 'react';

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

function ExampleEditor() {
	return (
		<Editor
			appearance="comment"
			allowDate
			allowStatus
			quickInsert
			emojiProvider={emojiProvider}
			mentionProvider={mentionProvider}
			popupsMountPoint={getDocument()?.body}
		/>
	);
}

export default (): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	const openModal = useCallback(() => setIsOpen(true), []);
	const closeModal = useCallback(() => setIsOpen(false), []);

	return (
		<div css={bodyStyles}>
			{!isOpen && <ExampleEditor />}
			<Button appearance="primary" onClick={openModal}>
				Open modal
			</Button>

			<ModalTransition>
				{isOpen && (
					<Modal onClose={closeModal} width="large">
						<ModalHeader hasCloseButton>
							<ModalTitle>Editor inside Modal</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<ExampleEditor />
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
