import { WikiMarkupTransformer } from '../../index';

it('adds strong to emphasized header text but keeps code marks separate', () => {
	const cell = new WikiMarkupTransformer().parse('|| _Label_ {{value}} ||').firstChild?.firstChild
		?.firstChild;
	const paragraph = cell?.firstChild;
	const runs: Record<string, string[]> = {};
	paragraph?.forEach((node) => {
		runs[node.textContent.trim()] = node.marks.map((mark) => mark.type.name).sort();
	});

	expect(cell?.type.name).toBe('tableHeader');
	expect(runs.Label).toStrictEqual(['em', 'strong']);
	expect(runs.value).toStrictEqual(['code']);
});
