import { mapCodeLanguage, supportedLanguages } from '../languageMap';

describe('Confluence code languages', () => {
	it('exposes storage-format aliases for editor code languages', () => {
		expect(mapCodeLanguage('c++')).toBe('cpp');
		expect(mapCodeLanguage('csharp')).toBe('c#');
		expect(mapCodeLanguage('shell')).toBe('bash');
		expect(mapCodeLanguage('sql')).toBe('sql');
		expect(supportedLanguages).toEqual(expect.arrayContaining(['cpp', 'c#', 'bash', 'sql']));
		expect(supportedLanguages).not.toContain('csharp');
	});
});
