import { mapping } from '../../../encoder/emoji-unicode-mapping';

it('preserves the Unicode sequence for a joined emoji', () => {
	expect(Array.from(mapping['1f469-200d-1f680'] ?? '', (part) => part.codePointAt(0))).toEqual([
		0x1f469, 0x200d, 0x1f680,
	]);
});
