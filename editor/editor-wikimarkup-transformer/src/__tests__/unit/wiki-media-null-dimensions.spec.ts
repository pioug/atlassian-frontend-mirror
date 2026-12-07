import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import getMediaSingleNodeView from '../../parser/nodes/mediaSingle';

it('leaves both dimensions unset when the media context supplies null defaults', () => {
	const media = getMediaSingleNodeView(
		defaultSchema,
		'preview.png',
		{},
		{
			defaults: { media: { width: null, height: null } },
		},
	).firstChild;

	expect(media?.attrs).toMatchObject({
		id: 'preview.png',
		type: 'file',
		width: null,
		height: null,
	});
});
