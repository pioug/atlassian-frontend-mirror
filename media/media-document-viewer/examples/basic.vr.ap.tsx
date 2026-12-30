import React from 'react';

import { DocumentViewer } from '@atlaskit/media-document-viewer/document-viewer';

import { contents, imageUrl } from './utils/dummy-data';

export default function Basic(): React.JSX.Element {
	const getContent = async () => contents;
	const getPageImageUrl = async () => imageUrl;

	return <DocumentViewer getContent={getContent} getPageImageUrl={getPageImageUrl} zoom={1.75} />;
}
