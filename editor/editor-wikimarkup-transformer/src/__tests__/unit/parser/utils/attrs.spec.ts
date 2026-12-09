import { parseAttrs } from '../../../../parser/utils/attrs';

describe('wiki color attributes', () => {
	it('uses the first supplied value and retains equals signs within a value', () => {
		expect(parseAttrs('title=First|title=Second|url=https://example.com/?q=a=b')).toStrictEqual({
			title: 'First',
			url: 'https://example.com/?q=a=b',
		});
	});
});
