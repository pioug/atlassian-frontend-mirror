import { mapping } from '../../../encoder/emoji-unicode-mapping';

it('preserves the Unicode sequence for a joined emoji', () => {
	// @ts-expect-error TS2769 (FUN-1770 migration; preserve existing behavior)
	expect(Array.from(mapping['1f469-200d-1f680'], (part) => part.codePointAt(0))).toEqual([
		0x1f469, 0x200d, 0x1f680,
	]);
});
