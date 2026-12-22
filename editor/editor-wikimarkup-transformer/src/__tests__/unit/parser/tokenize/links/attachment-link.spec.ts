import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { attachmentLinkResolver } from '../../../../../parser/tokenize/links/attachment-link';
import { parseContentLink } from '../../../../../parser/tokenize/links/link-parser';

it('uses mapped attachment IDs and the target collection', () => {
	const link = parseContentLink('^diagram.pdf');
	const context = {
		conversion: { mediaConversion: { 'diagram.pdf': { transform: 'asset' } } },
		hydration: { media: { targetCollectionId: 'collection' } },
	};

	const result = attachmentLinkResolver(link, schema, context);
	expect(result?.[0]?.type.name).toBe('mediaGroup');
	expect(result?.[0]?.firstChild?.attrs).toMatchObject({ id: 'asset', collection: 'collection' });
});

it('allows the next resolver to try a link without an attachment name', () => {
	expect(attachmentLinkResolver(parseContentLink('Page'), schema, {})).toBeUndefined();
});
