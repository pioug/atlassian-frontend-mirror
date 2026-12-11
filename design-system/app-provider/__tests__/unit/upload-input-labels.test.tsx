import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { FileUploadButton } from '../../examples/board-example-components/file-upload-button';
import { LogoUpload } from '../../examples/board-example-components/logo-upload';

const imageUrl = 'data:image/png;base64,test';

describe.each([undefined, imageUrl])('upload input labels with image %s', (url) => {
	it('names the logo file input', () => {
		render(<LogoUpload logoUrl={url} onLogoUpload={jest.fn()} onLogoRemove={jest.fn()} />);

		expect(screen.getByLabelText('Upload logo')).toHaveAttribute('type', 'file');
	});

	it('names the custom image file input using the supplied upload label', () => {
		render(
			<FileUploadButton
				label="Background image"
				isEnabled
				onToggleChange={jest.fn()}
				onFileUpload={jest.fn()}
				uploadButtonLabel="Upload custom image"
				imageUrl={url}
			/>,
		);

		expect(screen.getByLabelText('Upload custom image')).toHaveAttribute('type', 'file');
	});
});
