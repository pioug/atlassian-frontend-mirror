import { mockGetUrl, mockInvokeUrl, mockRules } from '../common/mocks';
import { type ManualRulesById, UserInputType, type UserInputValue } from '../common/types';
import { performPostRequest } from '../common/utils/performPostRequest';
import { invokeManuallyTriggeredRule } from './invokeManuallyTriggeredRule';
import { searchManuallyTriggeredRules } from './searchManuallyTriggeredRules';

jest.mock('../common/utils/getInvocationUrl', () => ({
	getInvocationUrl: jest.fn().mockImplementation(() => mockInvokeUrl),
}));
jest.mock('../common/utils/getSearchUrl', () => ({
	getSearchUrl: jest.fn().mockImplementation(() => mockGetUrl),
}));
jest.mock('../common/utils/performPostRequest', () => ({
	performPostRequest: jest.fn().mockImplementation(() => mockRules),
}));

describe('searchManuallyTriggeredRules', () => {
	const site = 'ari:cloud:platform::site/123';
	const objectAri = 'ari:cloud:opsgenie::alert/123';

	test('should return manual rules formatted by id when payload is valid', async () => {
		const rulesById: ManualRulesById = await searchManuallyTriggeredRules(site, {
			objects: [objectAri],
		});
		expect(rulesById).toEqual({
			0: {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				id: mockRules.data[0].id,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				name: mockRules.data[0].name,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				ruleScope: mockRules.data[0].ruleScope,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				userInputPrompts: mockRules.data[0].userInputs,
			},
			1: {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				id: mockRules.data[1].id,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				name: mockRules.data[1].name,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				ruleScope: mockRules.data[1].ruleScope,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				userInputPrompts: mockRules.data[1].userInputs,
			},
			2: {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				id: mockRules.data[2].id,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				name: mockRules.data[2].name,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				ruleScope: mockRules.data[2].ruleScope,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				userInputPrompts: mockRules.data[2].userInputs,
			},
		});
	});
});

describe('invokeManuallyTriggeredRule', () => {
	const cloudId = 'test:cloudId';
	const object = 'ari:cloud:opsgenie::alert/123';

	test('user inputs should not be appended to body if none were passed', async () => {
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		await invokeManuallyTriggeredRule(cloudId, mockRules.data[0].id, [object]);
		expect(performPostRequest).toHaveBeenCalledWith(expect.anything(), {
			body: JSON.stringify({ objects: [object] }),
		});
	});

	test('user inputs should be appended to body if passed', async () => {
		const userInputs: Record<string, UserInputValue> = {
			someInput: { inputType: UserInputType.TEXT, value: 'someValue' },
		};
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		await invokeManuallyTriggeredRule(cloudId, mockRules.data[0].id, [object], userInputs);
		expect(performPostRequest).toHaveBeenCalledWith(expect.anything(), {
			body: JSON.stringify({ objects: [object], userInputs }),
		});
	});
});
