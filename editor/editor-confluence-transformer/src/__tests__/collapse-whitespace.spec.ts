import collapseWhitespace from '../collapse-whitespace';

describe('collapseWhitespace', () => {
	it('preserves the contents of a caller-defined preformatted element', () => {
		const root = document.createElement('div');
		root.innerHTML = '<p>  a   b  </p><code>  c\n  d  </code>';

		collapseWhitespace(
			root,
			(node) => node.nodeName === 'P',
			(node) => node.nodeName === 'CODE',
		);

		expect(root.innerHTML).toBe('<p>a b</p><code>  c\n  d  </code>');
	});
});
