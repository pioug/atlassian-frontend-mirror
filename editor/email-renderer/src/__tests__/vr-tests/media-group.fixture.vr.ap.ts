import type { ComponentType } from 'react';

import { doc, media, mediaGroup } from '@atlaskit/adf-utils/builders';

import type { MetaDataContext } from '../../interfaces';
import { emailComponent } from './email-component.vr.ap';

const context: MetaDataContext = {
	hydration: {
		mediaMetaData: {
			doc: {
				name: 'My bachelor thesis.pdf',
				mediaType: 'doc',
				mimeType: 'application/pdf',
				size: 12345,
			},
			video: {
				name: 'Full concert.mpeg',
				mediaType: 'video',
				mimeType: 'video/mpeg',
				size: 982347,
			},
		},
	},
};

const file = (id: string) => media({ id, type: 'file', collection: 'collection' });

export const MediaGroup: ComponentType = emailComponent(
	doc(mediaGroup(file('doc'), file('video'))),
	context,
);
