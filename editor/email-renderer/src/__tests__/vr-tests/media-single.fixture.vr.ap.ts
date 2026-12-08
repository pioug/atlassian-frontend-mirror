import type { ComponentType } from 'react';

import { doc, media, mediaSingle } from '@atlaskit/adf-utils/builders';

import type { MetaDataContext } from '../../interfaces';
import { emailComponent } from './email-component.vr.ap';

const context: MetaDataContext = {
	hydration: {
		mediaMetaData: {
			image: {
				name: 'Dark wallpaper theme.jpg',
				mediaType: 'image',
				mimeType: 'image/jpeg',
				size: 54981,
			},
		},
	},
};

const file = (id: string) => media({ id, type: 'file', collection: 'collection' });

export const MediaSingle: ComponentType = emailComponent(
	doc(
		mediaSingle({ layout: 'center' })(file('image')),
		mediaSingle({ layout: 'center' })(
			media({ type: 'external', url: 'https://example.com/picture.png' }),
		),
	),
	context,
);
