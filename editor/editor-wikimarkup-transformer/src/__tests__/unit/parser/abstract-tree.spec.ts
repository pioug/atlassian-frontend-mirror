import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../index';
import AbstractTree from '../../../parser/abstract-tree';

it('builds an editable paragraph when the input produces no blocks', () => {
	const doc = new AbstractTree(schema, '').getProseMirrorModel({});

	expect(doc).toEqual(schema.node('doc', null, [schema.node('paragraph')]));
	expect(new WikiMarkupTransformer(schema).encode(doc)).toBe('');
});
