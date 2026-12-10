import { generateUrlWithParams } from '../src/generateUrlWithParams';

describe('generateUrlWithParams', () => {
	test('should generate URL with all parameters', () => {
		const url = 'https://example.com';
		const bridge = 'testBridge';
		const interactionSessionId = '12345';
		const product = 'testProduct';
		const subProduct = 'testSubProduct';

		const result = generateUrlWithParams(url, bridge, interactionSessionId, product, subProduct);
		expect(result).toBe(
			'https://example.com/?xpis=eyJicmlkZ2UiOiJ0ZXN0QnJpZGdlIiwiaWQiOiIxMjM0NSIsInNvdXJjZSI6InRlc3RQcm9kdWN0LXRlc3RTdWJQcm9kdWN0In0%3D',
		);
	});

	test('should generate URL without subProduct if not provided', () => {
		const url = 'https://example.com';
		const bridge = 'testBridge';
		const interactionSessionId = '12345';
		const product = 'testProduct';

		const result = generateUrlWithParams(url, bridge, interactionSessionId, product);
		expect(result).toBe(
			'https://example.com/?xpis=eyJicmlkZ2UiOiJ0ZXN0QnJpZGdlIiwiaWQiOiIxMjM0NSIsInNvdXJjZSI6InRlc3RQcm9kdWN0In0%3D',
		);
	});

	describe('Relative URLs', () => {
		test('should generate parameters for relative URL', () => {
			const url = '/a/partial/url';
			const bridge = 'testBridge';
			const interactionSessionId = '12345';
			const product = 'testProduct';
			const subProduct = 'testSubProduct';

			const result = generateUrlWithParams(url, bridge, interactionSessionId, product, subProduct);
			expect(result).toBe(
				'/a/partial/url?xpis=eyJicmlkZ2UiOiJ0ZXN0QnJpZGdlIiwiaWQiOiIxMjM0NSIsInNvdXJjZSI6InRlc3RQcm9kdWN0LXRlc3RTdWJQcm9kdWN0In0%3D',
			);
		});

		test('should generate parameters for relative URL with existing query parameters', () => {
			const url = '/a/partial/url?existing=param';
			const bridge = 'testBridge';
			const interactionSessionId = '12345';
			const product = 'testProduct';
			const subProduct = 'testSubProduct';

			const result = generateUrlWithParams(url, bridge, interactionSessionId, product, subProduct);
			expect(result).toBe(
				'/a/partial/url?existing=param&xpis=eyJicmlkZ2UiOiJ0ZXN0QnJpZGdlIiwiaWQiOiIxMjM0NSIsInNvdXJjZSI6InRlc3RQcm9kdWN0LXRlc3RTdWJQcm9kdWN0In0%3D',
			);
		});

		test('should preserve fragments on relative URLs', () => {
			const result = generateUrlWithParams(
				'/a/partial/url?existing=param#details',
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(/^\/a\/partial\/url\?existing=param&xpis=[^#]+#details$/);
		});

		test('should preserve the authority and fragment on protocol-relative URLs', () => {
			const result = generateUrlWithParams(
				'//jira.atlassian.com/browse/ABC-1?existing=param#details',
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(
				/^\/\/jira\.atlassian\.com\/browse\/ABC-1\?existing=param&xpis=[^#]+#details$/,
			);
		});

		test('preserves the authority of a whitespace-prefixed protocol-relative URL', () => {
			const result = generateUrlWithParams(
				' \t//jira.atlassian.com//browse/ABC-1?existing=param#details',
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(
				/^\/\/jira\.atlassian\.com\/\/browse\/ABC-1\?existing=param&xpis=[^#]+#details$/,
			);
		});

		test.each([
			['leading C0 control characters', '\x01//jira.atlassian.com/browse/ABC-1'],
			['a slash followed by a backslash', '/\\jira.atlassian.com/browse/ABC-1'],
			['leading backslashes', '\\\\jira.atlassian.com/browse/ABC-1'],
			['an embedded tab', '/\t/jira.atlassian.com/browse/ABC-1'],
		])('preserves the parsed authority for %s', (_description, url) => {
			const result = generateUrlWithParams(url, 'testBridge', '12345', 'testProduct');

			expect(result).toMatch(/^\/\/jira\.atlassian\.com\/browse\/ABC-1\?xpis=/);
		});

		test('does not treat Unicode whitespace as a protocol-relative prefix', () => {
			const result = generateUrlWithParams(
				'\u00A0//jira.atlassian.com/browse/ABC-1',
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(/^\/%C2%A0\/\/jira\.atlassian\.com\/browse\/ABC-1\?xpis=/);
		});

		test('preserves a protocol-relative authority matching the placeholder host', () => {
			const result = generateUrlWithParams(
				'//localhost/browse/ABC-1',
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(/^\/\/localhost\/browse\/ABC-1\?xpis=/);
		});

		test.each(['80', '443'])('preserves an explicit :%s port on protocol-relative URLs', (port) => {
			const result = generateUrlWithParams(
				`//jira.atlassian.com:${port}/browse/ABC-1`,
				'testBridge',
				'12345',
				'testProduct',
			);

			expect(result).toMatch(new RegExp(`^//jira\\.atlassian\\.com:${port}/browse/ABC-1\\?xpis=`));
		});
	});
});
