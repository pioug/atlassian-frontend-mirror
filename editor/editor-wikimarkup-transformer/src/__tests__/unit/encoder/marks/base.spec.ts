import { baseMarkPattern } from '../../../../encoder/marks/__base';

describe('wiki formatting whitespace', () => {
	it('leaves whitespace-only and empty text unformatted', () => {
		expect(baseMarkPattern(' \t ', '*')).toBe(' \t ');
		expect(baseMarkPattern('', '_')).toBe('');
	});
});
