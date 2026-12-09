import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import getMediaGroupNodeView from '../../../../parser/nodes/mediaGroup';

describe('wiki media parsing', () => {
	const transformer = new WikiMarkupTransformer();

	const context = {
		conversion: { mediaConversion: { 'report.pdf': { transform: 'file-id' } } },
		hydration: { media: { targetCollectionId: 'uploads' } },
	};

	it('turns an attachment into a hydrated media group', () => {
		const group = transformer.parse('[^report.pdf]', context).firstChild;

		expect(group?.type.name).toBe('mediaGroup');
		expect(group?.firstChild?.attrs).toMatchObject({
			id: 'file-id',
			type: 'file',
			collection: 'uploads',
		});
		expect(getMediaGroupNodeView(schema, 'orphan.pdf').firstChild?.attrs.id).toBe('orphan.pdf');
	});
});
