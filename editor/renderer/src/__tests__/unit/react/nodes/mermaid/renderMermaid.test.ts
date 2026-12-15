import { getDocument } from '@atlaskit/browser-apis';

import {
	encodeSvgToDataUri,
	MAX_MERMAID_SOURCE_LENGTH,
	renderMermaidDataUri,
	resetMermaidRendererForTesting,
} from '../../../../../react/nodes/codeBlock/mermaid/renderMermaid';

const mockInitialize = jest.fn();
const mockMermaidDraw = jest.fn();

jest.mock('mermaid', () => ({
	__esModule: true,
	default: {
		initialize: (...args: unknown[]) => mockInitialize(...args),
		render: (...args: unknown[]) => mockMermaidDraw(...args),
	},
}));

jest.mock('@atlaskit/browser-apis', () => ({
	getDocument: jest.fn(() => document),
}));

const mockedGetDocument = getDocument as jest.MockedFunction<typeof getDocument>;

const decodeDataUri = (uri: string): string => {
	const prefix = 'data:image/svg+xml;base64,';
	expect(uri.startsWith(prefix)).toBe(true);
	return Buffer.from(uri.slice(prefix.length), 'base64').toString('utf8');
};

describe('renderMermaidDataUri', () => {
	beforeEach(() => {
		resetMermaidRendererForTesting();
		mockInitialize.mockReset();
		mockMermaidDraw.mockReset();
		mockedGetDocument.mockReturnValue(document);
	});

	it('initializes mermaid strictly with locked secure keys, pinned font, and base64-encodes UTF-8 SVG', async () => {
		mockMermaidDraw.mockImplementation(async (id: string) => ({
			svg: `<svg id="${id}" xmlns="http://www.w3.org/2000/svg"><text>A → B 🚀</text></svg>`,
		}));

		const first = await renderMermaidDataUri('graph TD; A-->B;', 'light');
		const second = await renderMermaidDataUri('graph TD; A-->B;', 'light');

		expect(decodeDataUri(first)).toContain('id="atlaskit-renderer-mermaid-1"');
		expect(decodeDataUri(first)).toContain('A → B 🚀');
		expect(decodeDataUri(second)).toContain('id="atlaskit-renderer-mermaid-2"');
		expect(mockInitialize).toHaveBeenCalledWith(
			expect.objectContaining({
				startOnLoad: false,
				securityLevel: 'strict',
				theme: 'default',
				htmlLabels: false,
				suppressErrorRendering: true,
				secure: expect.arrayContaining([
					'securityLevel',
					'htmlLabels',
					'themeCSS',
					'fontFamily',
					'altFontFamily',
					'themeVariables',
					'dompurifyConfig',
				]),
			}),
		);

		await renderMermaidDataUri('graph TD; A-->B;', 'dark');
		expect(mockInitialize).toHaveBeenLastCalledWith(
			expect.objectContaining({
				theme: 'dark',
				securityLevel: 'strict',
				htmlLabels: false,
			}),
		);
	});

	it('serializes concurrent renders and recovers cleanly after an error while cleaning up DOM', async () => {
		const callOrder: string[] = [];
		let releaseFirst!: () => void;
		const firstGate = new Promise<void>((resolve) => {
			releaseFirst = resolve;
		});

		mockMermaidDraw.mockImplementationOnce(async (id: string) => {
			callOrder.push('start-1');
			const stray = document.createElement('div');
			stray.id = id;
			document.body.appendChild(stray);
			await firstGate;
			callOrder.push('fail-1');
			throw new Error('Syntax error in graph');
		});

		mockMermaidDraw.mockImplementationOnce(async () => {
			callOrder.push('start-2');
			return { svg: '<svg xmlns="http://www.w3.org/2000/svg"><text>Second</text></svg>' };
		});

		const firstPromise = renderMermaidDataUri('invalid mermaid', 'light');
		const secondPromise = renderMermaidDataUri('graph LR; X-->Y;', 'light');

		releaseFirst();

		await expect(firstPromise).rejects.toThrow('Syntax error in graph');
		const secondResult = await secondPromise;
		expect(decodeDataUri(secondResult)).toContain('Second');
		expect(callOrder).toEqual(['start-1', 'fail-1', 'start-2']);
		expect(document.getElementById('atlaskit-renderer-mermaid-1')).toBeNull();
	});

	it('rejects non-SVG output, empty sources, oversized sources (>50k chars), and SSR (no document)', async () => {
		expect(() => encodeSvgToDataUri('<div>not svg</div>')).toThrow('valid SVG');
		await expect(renderMermaidDataUri('   ', 'light')).rejects.toThrow('empty');
		await expect(
			renderMermaidDataUri('a'.repeat(MAX_MERMAID_SOURCE_LENGTH + 1), 'light'),
		).rejects.toThrow('maximum supported length');

		mockedGetDocument.mockReturnValue(null);
		await expect(renderMermaidDataUri('graph TD; A-->B;', 'light')).rejects.toThrow(
			'browser environment',
		);
		expect(mockMermaidDraw).not.toHaveBeenCalled();
	});
});
