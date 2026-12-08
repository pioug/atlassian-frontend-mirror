import { markOverrideRuleFor } from '../../markOverrideRules';

describe('UnsupportedMark Override Rule', () => {
	describe('which allow override', () => {
		const marksWhichAllowOverride = [
			'link',
			'em',
			'strong',
			'strike',
			'subsup',
			'underline',
			'code',
			'textColor',
			'backgroundColor',
			'confluenceInlineComment',
			'breakout',
			'alignment',
			'indentation',
			'border',
		];
		marksWhichAllowOverride.forEach((markType) => {
			it(`should return true for ${markType} mark`, () => {
				const overrideRule = markOverrideRuleFor(markType).canOverrideUnsupportedMark();
				expect(overrideRule).toBe(true);
			});
		});
	});

	it('should return false as default behaviour when a mark does not have a rule defined', () => {
		const markType = 'some';
		const overrideRule = markOverrideRuleFor(markType).canOverrideUnsupportedMark();
		expect(overrideRule).toBe(false);
	});
});

describe('markOverrideRuleFor', () => {
	it('allows an ordinary formatting mark to replace unsupported formatting', () => {
		expect(markOverrideRuleFor('strong').canOverrideUnsupportedMark()).toBe(true);
	});

	it('keeps unknown or empty mark names on the restrictive path', () => {
		expect(markOverrideRuleFor('unknown-mark').canOverrideUnsupportedMark()).toBe(false);
		expect(markOverrideRuleFor('').canOverrideUnsupportedMark()).toBe(false);
	});
});
