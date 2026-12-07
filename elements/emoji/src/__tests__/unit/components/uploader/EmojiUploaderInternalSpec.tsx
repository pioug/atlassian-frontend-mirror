import React from 'react';

import { screen } from '@testing-library/react';

import { EmojiUploaderInternal } from '../../../../components/uploader/EmojiUploaderInternal';
import { getEmojiResourcePromise } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiUploaderInternal', () => {
	it('loads the upload panel once the emoji resource resolves', async () => {
		renderWithIntl(<EmojiUploaderInternal emojiProvider={getEmojiResourcePromise()} />);

		expect(screen.queryByTestId('upload-emoji-component')).toBeNull();
		expect(await screen.findByTestId('upload-emoji-component')).toBeInTheDocument();
	});
});
