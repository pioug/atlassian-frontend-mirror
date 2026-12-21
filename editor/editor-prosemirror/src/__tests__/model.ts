describe('prosemirror-model', () => {
	it('should export the same public functions', () => {
		const wrapper = require('prosemirror-model');
		const original = require('../model');
		const originalPublicFunctions = Object.keys(original)
			.filter((f) => !f.startsWith('__'))
			.sort();
		const wrapperFunctions = Object.keys(wrapper).sort();

		expect(wrapperFunctions).toEqual(originalPublicFunctions);
	});
});
