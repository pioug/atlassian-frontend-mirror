// THIS FILE IS GENERATED. DO NOT MODIFY IT MANUALLY.
export {};

describe('quick-insert wrapper', () => {
	it('check ./quick-insert exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert');
		const wrapper = require('../quick-insert/index');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./quick-insert/quick-insert-plugin exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert/quick-insert-plugin');
		const wrapper = require('../quick-insert/entry-points/quick-insert-plugin');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./quick-insert/registry-element-browser exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert/registry-element-browser');
		const wrapper = require('../quick-insert/entry-points/registry-element-browser');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./quick-insert/quick-insert-plugin-type exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert/quick-insert-plugin-type');
		const wrapper = require('../quick-insert/entry-points/quick-insert-plugin-type');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./quick-insert/registered-menu/model exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert/registered-menu/model');
		const wrapper = require('../quick-insert/ui/registered-menu/get-quick-insert-menu-model');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});

	it('check ./quick-insert/registered-menu/search-analytics exports all the same variables as the original', () => {
		const original = require('@atlaskit/editor-plugin-quick-insert/registered-menu/search-analytics');
		const wrapper = require('../quick-insert/ui/registered-menu/useQuickInsertSearchAnalytics');
		const originalKeys = Object.keys(original).sort();
		const wrapperKeys = Object.keys(wrapper).sort();
		expect(originalKeys).toEqual(wrapperKeys);
	});
});
