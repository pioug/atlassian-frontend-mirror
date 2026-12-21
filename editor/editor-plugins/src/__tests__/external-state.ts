// THIS FILE IS GENERATED. DO NOT MODIFY IT MANUALLY.
export {};

describe('external-state wrapper', () => {
	it('check ./external-state/externalStatePlugin exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-external-state/externalStatePlugin');
		const wrapper = require('../external-state/entry-points/externalStatePlugin');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./external-state/externalStatePluginType exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-external-state/externalStatePluginType');
		const wrapper = require('../external-state/entry-points/externalStatePluginType');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});
});
