// THIS FILE IS GENERATED. DO NOT MODIFY IT MANUALLY.
export {};

describe('numbered-headings wrapper', () => {
	it('check ./numbered-headings/numberedHeadingsPlugin exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-numbered-headings/numberedHeadingsPlugin');
		const wrapper = require('../numbered-headings/entry-points/numberedHeadingsPlugin');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./numbered-headings/numberedHeadingsPluginType exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-numbered-headings/numberedHeadingsPluginType');
		const wrapper = require('../numbered-headings/entry-points/numberedHeadingsPluginType');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});
});
