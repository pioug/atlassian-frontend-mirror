import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../../index';
import { parseContentLink } from '../../../../../parser/tokenize/links/link-parser';
import { resolveLink } from '../../../../../parser/tokenize/links/link-resolver';

describe('wiki bracket links', () => {
	it('falls back to the original text for an unresolved page link', () => {
		expect(resolveLink(parseContentLink('Unknown page'), schema, {})).toBeUndefined();
		expect(new WikiMarkupTransformer().parse('[Unknown page]').textContent).toBe('[Unknown page]');
	});
});
