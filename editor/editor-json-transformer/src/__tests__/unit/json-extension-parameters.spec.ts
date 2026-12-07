import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { toJSON } from '../../toJSON';

it('drops null object fields while preserving the contents of extension arrays', () => {
	const parameters = {
		options: { title: 'Report', display: null },
		columns: [{ name: 'Owner', defaultValue: null }, null],
	};
	const extension = defaultSchema.nodes.extension.create({
		extensionType: 'example',
		extensionKey: 'report',
		parameters,
	});

	const encoded = toJSON(extension);

	expect(encoded.attrs).toMatchObject({
		parameters: {
			options: { title: 'Report' },
			columns: [{ name: 'Owner', defaultValue: null }, null],
		},
	});
	expect(encoded.attrs).not.toHaveProperty('parameters.options.display');
	expect(parameters.options).toStrictEqual({ title: 'Report', display: null });
});
