import collapseWhitespace from '../../collapse-whitespace';

describe('collapseWhitespace', () => {
	it('honors a caller-defined block boundary within inline HTML', () => {
		const root = document.createElement('div');
		root.innerHTML = '<span> one   two </span>  <span> three </span>';

		collapseWhitespace(root, (node) => node.nodeName === 'SPAN');

		expect(root.innerHTML).toBe('<span>one two</span><span>three</span>');
	});
});
