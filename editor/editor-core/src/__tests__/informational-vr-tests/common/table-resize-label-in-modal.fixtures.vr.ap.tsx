import React from 'react';

import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';

import { Editor } from '../../../index';

const paragraph = { type: 'paragraph' };
const table = (localId: string) => ({
	type: 'table',
	attrs: { localId },
	content: [
		{
			type: 'tableRow',
			content: Array.from({ length: 20 }, () => ({
				type: 'tableCell',
				attrs: { colwidth: [120] },
				content: [paragraph],
			})),
		},
	],
});

export function TableResizeLabelInModal(): React.JSX.Element {
	return (
		<Modal label="Table editor" width="medium">
			<ModalBody>
				<Editor
					appearance="comment"
					allowTables={{ advanced: true, allowTableResizing: true }}
					defaultValue={{
						version: 1,
						type: 'doc',
						content: [
							table('first-table'),
							...Array(28).fill(paragraph),
							table('resized-table'),
							...Array(16).fill(paragraph),
						],
					}}
				/>
			</ModalBody>
		</Modal>
	);
}
