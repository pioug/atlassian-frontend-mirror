import type { ComponentType } from 'react';

import { p } from '@atlaskit/adf-utils/builders';

import type { MetaDataContext } from '../../interfaces';
import { emailComponent } from './email-component.vr.ap';

const context: MetaDataContext = {
	hydration: {
		mediaMetaData: {
			archive: {
				name: 'Backup.zip',
				mediaType: 'archive',
				mimeType: 'application/zip',
				size: 4383,
			},
		},
	},
};

export const MediaInline: ComponentType = emailComponent(
	{
		type: 'doc',
		version: 1,
		content: [
			p('See ', { type: 'mediaInline', attrs: { id: 'archive', collection: 'collection' } }),
		],
	},
	context,
);
