/** @jest-environment node */

import { rule } from '../rules/no-before-each-reset-modules';
import { tsRuleTester } from './utils/_tester';

tsRuleTester.run('no-before-each-reset-modules', rule, {
	valid: [
		'beforeEach(() => jest.useFakeTimers());',
		'beforeAll(() => jest.resetModules());',
		'beforeEach(setup); it("loads fresh", () => jest.resetModules());',
	],
	invalid: [
		{
			code: 'beforeEach(function () { jest.resetModules(); });',
			errors: [{ messageId: 'noResetModulesInBeforeEach' }],
		},
		{
			code: 'beforeEach(() => jest.resetModules());',
			errors: [{ messageId: 'noResetModulesInBeforeEach' }],
		},
	],
});
