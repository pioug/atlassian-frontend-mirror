import createJIRASchema from '@atlaskit/adf-schema/schema-jira';
import { doc, p, mention } from '@atlaskit/editor-test-helpers/doc-builder';

import { checkEncode, checkParseEncodeRoundTrips } from './_test-helpers';

const schema = createJIRASchema({ allowMentions: true });
const mentionEncoder = (userId: string) => `/secure/ViewProfile?name=${userId}`;

describe('JIRATransformer', () => {
	describe('mentions', () => {
		checkParseEncodeRoundTrips(
			'mention node',
			schema,
			`<p>Text <a class="user-hover" href="/secure/ViewProfile?name=Starr" rel="Starr">@Cheryll Maust</a> text</p>`,
			doc(p('Text ', mention({ id: 'Starr', text: '@Cheryll Maust' })(), ' text')),
			{ mention: mentionEncoder },
		);

		checkEncode(
			'uses the mention ID as the href when no custom encoder is supplied',
			schema,
			doc(p(mention({ id: 'u42', text: '@Ari' })())),
			'<p><a class="user-hover" href="u42" rel="u42">@Ari</a></p>',
		);
	});
});
