// THIS FILE IS GENERATED. DO NOT MODIFY IT MANUALLY.
export {};

describe('node-context wrapper', () => {
	it('check ./node-context exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-node-context');
		const wrapper = require('../node-context/index');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});
});
