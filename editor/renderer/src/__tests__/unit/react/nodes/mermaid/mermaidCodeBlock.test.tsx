import React, { act } from 'react';

import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import { getDocument } from '@atlaskit/browser-apis';
import { useThemeObserver } from '@atlaskit/tokens/use-theme-observer';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import AnalyticsContext from '../../../../../analytics/analyticsContext';
import { MermaidCodeBlock } from '../../../../../react/nodes/codeBlock/mermaid/mermaidCodeBlock';
import { renderMermaidDataUri } from '../../../../../react/nodes/codeBlock/mermaid/renderMermaid';
import ReactRenderer from '../../../../../ui/Renderer';

jest.mock('@atlaskit/code/code-block', () => ({
	__esModule: true,
	default: ({ text }: { text: string }) => <pre data-testid="mock-ak-code-block">{text}</pre>,
}));

jest.mock('@atlaskit/browser-apis', () => ({
	getDocument: jest.fn(() => document),
}));

jest.mock('@atlaskit/tokens/use-theme-observer', () => ({
	useThemeObserver: jest.fn(() => ({ colorMode: 'light' })),
}));

jest.mock('../../../../../react/nodes/codeBlock/mermaid/renderMermaid', () => ({
	renderMermaidDataUri: jest.fn(),
}));

const mockedRenderMermaidDataUri = renderMermaidDataUri as jest.MockedFunction<
	typeof renderMermaidDataUri
>;
const mockedGetDocument = getDocument as jest.MockedFunction<typeof getDocument>;
const mockedUseThemeObserver = useThemeObserver as jest.MockedFunction<typeof useThemeObserver>;

const MERMAID_SOURCE = 'graph TD;\n  A[Start] --> B[End];';
const MERMAID_LANGUAGE = 'mermaid';
const LIGHT_DATA_URI = 'data:image/svg+xml;base64,PHN2Zz48dGV4dD5MaWdodDwvdGV4dD48L3N2Zz4=';
const DARK_DATA_URI = 'data:image/svg+xml;base64,PHN2Zz48dGV4dD5EYXJrPC90ZXh0Pjwvc3ZnPg==';

const blockWithWrap = (text: string) => (
	<IntlProvider locale="en">
		<MermaidCodeBlock
			allowWrapCodeBlock
			codeBidiWarningTooltipEnabled={false}
			language={MERMAID_LANGUAGE}
			text={text}
		/>
	</IntlProvider>
);

describe('Renderer - @atlaskit/renderer/mermaid (MermaidCodeBlock)', () => {
	beforeEach(() => {
		mockedRenderMermaidDataUri.mockReset();
		mockedGetDocument.mockReturnValue(document);
		mockedUseThemeObserver.mockReturnValue({
			colorMode: 'light',
		} as ReturnType<typeof useThemeObserver>);
	});

	it('keeps non-Mermaid code blocks on stock CodeBlock without calling Mermaid', () => {
		render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language="typescript"
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Exercise the stock code block's className contract.
					className="caller"
					text="const x = 1;"
				/>
			</IntlProvider>,
		);

		expect(screen.getByTestId('mock-ak-code-block')).toHaveTextContent('const x = 1;');
		expect(screen.queryByTestId('renderer-mermaid-code-block')).not.toBeInTheDocument();
		expect(screen.getByTestId('mock-ak-code-block').closest('.code-block')).toHaveClass('caller');
		expect(mockedRenderMermaidDataUri).not.toHaveBeenCalled();
	});

	it('renders stock CodeBlock while loading, then renders accessible SVG img with toggle and no nested .code-block', async () => {
		const user = userEvent.setup();

		let resolveUri!: (uri: string) => void;
		mockedRenderMermaidDataUri.mockReturnValue(
			new Promise<string>((resolve) => {
				resolveUri = resolve;
			}),
		);

		const { container } = render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					allowCopyToClipboard={true}
					codeBidiWarningTooltipEnabled={false}
					language="mermaid"
					localId="mermaid-local-1"
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Exercise the stock code block's className contract.
					className="caller"
					text={MERMAID_SOURCE}
				/>
			</IntlProvider>,
		);

		expect(screen.getByTestId('mock-ak-code-block').closest('.code-block')).toHaveClass('caller');
		expect(screen.queryByTestId('renderer-mermaid-diagram')).not.toBeInTheDocument();

		await act(async () => {
			resolveUri(LIGHT_DATA_URI);
		});

		const diagramViewport = await screen.findByTestId('renderer-mermaid-diagram');
		expect(screen.getByTestId('renderer-mermaid-code-block')).toHaveClass('code-block', 'caller');
		expect(diagramViewport).not.toHaveAttribute('role', 'region');
		const diagramImg = screen.getByTestId('renderer-mermaid-diagram-img');
		expect(diagramImg).toHaveAttribute('src', LIGHT_DATA_URI);
		expect(diagramImg).toHaveAttribute(
			'alt',
			'Mermaid diagram. Switch to Source view to read the diagram text.',
		);
		expect(screen.getByTestId('renderer-mermaid-code-block')).toHaveAttribute(
			'data-local-id',
			'mermaid-local-1',
		);

		await expect(container).toBeAccessible();

		const diagramBtn = screen.getByTestId('renderer-mermaid-view-diagram');
		const sourceBtn = screen.getByTestId('renderer-mermaid-view-source');
		expect(diagramBtn).toHaveAttribute('aria-pressed', 'true');
		expect(sourceBtn).toHaveAttribute('aria-pressed', 'false');

		await user.click(sourceBtn);
		expect(screen.getByTestId('mock-ak-code-block')).toBeInTheDocument();
		expect(screen.queryByTestId('renderer-mermaid-diagram')).not.toBeInTheDocument();
		expect(sourceBtn).toHaveAttribute('aria-pressed', 'true');
		expect(container.getElementsByClassName('code-block')).toHaveLength(1);
		expect(screen.getByTestId('renderer-mermaid-code-block')).toHaveClass('caller');

		await expect(container).toBeAccessible();

		await user.click(diagramBtn);
		expect(screen.getByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);
		expect(diagramBtn).toHaveAttribute('aria-pressed', 'true');
	});

	it('stops click and keydown propagation on Diagram/Source toggle buttons', async () => {
		const user = userEvent.setup();
		mockedRenderMermaidDataUri.mockResolvedValue(LIGHT_DATA_URI);

		const parentClick = jest.fn();
		const parentKeyDown = jest.fn();

		render(
			<IntlProvider locale="en">
				<div onClick={parentClick} onKeyDown={parentKeyDown}>
					<MermaidCodeBlock
						codeBidiWarningTooltipEnabled={false}
						language={MERMAID_LANGUAGE}
						text={MERMAID_SOURCE}
					/>
				</div>
			</IntlProvider>,
		);

		const sourceBtn = await screen.findByTestId('renderer-mermaid-view-source');
		const diagramBtn = screen.getByTestId('renderer-mermaid-view-diagram');

		await user.click(sourceBtn);
		sourceBtn.focus();
		await user.keyboard('{Enter}');
		await user.click(diagramBtn);
		diagramBtn.focus();
		await user.keyboard(' ');

		expect(parentClick).not.toHaveBeenCalled();
		expect(parentKeyDown).not.toHaveBeenCalled();
	});

	it('falls back to stock CodeBlock with an accessible status banner on parse error', async () => {
		mockedRenderMermaidDataUri.mockRejectedValue(new Error('Parse error on line 1: graph ???'));

		const { container } = render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text="graph ???"
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Exercise the stock code block's className contract.
					className="caller"
				/>
			</IntlProvider>,
		);

		const errorBanner = await screen.findByTestId('renderer-mermaid-error');
		expect(errorBanner).toHaveAttribute('role', 'status');
		expect(errorBanner).toHaveAttribute('data-error-reason', 'invalid_syntax');
		expect(errorBanner).toHaveTextContent('Unable to render Mermaid diagram');
		expect(screen.getByTestId('mock-ak-code-block')).toHaveTextContent('graph ???');
		expect(screen.getByTestId('renderer-mermaid-code-block')).toHaveClass('code-block', 'caller');

		await expect(container).toBeAccessible();
	});

	it('shows the edited source instead of the old image while the new diagram renders', async () => {
		let resolveEdit!: (uri: string) => void;
		mockedRenderMermaidDataUri.mockResolvedValueOnce(LIGHT_DATA_URI).mockReturnValueOnce(
			new Promise<string>((resolve) => {
				resolveEdit = resolve;
			}),
		);
		const { rerender } = render(blockWithWrap(MERMAID_SOURCE));
		expect(await screen.findByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);

		const editedSource = 'graph LR; A --> C';
		rerender(blockWithWrap(editedSource));
		expect(screen.queryByTestId('renderer-mermaid-diagram-img')).not.toBeInTheDocument();
		expect(screen.getByTestId('renderer-mermaid-view-diagram')).toHaveAttribute(
			'aria-pressed',
			'true',
		);
		expect(screen.getByTestId('mock-ak-code-block')).toHaveTextContent(editedSource);

		await act(async () => {
			resolveEdit(DARK_DATA_URI);
		});
		expect(screen.getByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			DARK_DATA_URI,
		);
	});

	it('preserves Source and line wrapping when the diagram text changes', async () => {
		const user = userEvent.setup();
		mockedRenderMermaidDataUri.mockResolvedValue(LIGHT_DATA_URI);
		const { rerender } = render(blockWithWrap(MERMAID_SOURCE));
		await user.click(await screen.findByTestId('renderer-mermaid-view-source'));
		await user.click(screen.getByRole('button', { name: 'Turn on wrap' }));

		const editedSource = 'graph LR; A --> C';
		rerender(blockWithWrap(editedSource));
		expect(await screen.findByRole('button', { name: 'Turn off wrap' })).toBeInTheDocument();
		expect(screen.getByTestId('renderer-mermaid-view-source')).toHaveAttribute(
			'aria-pressed',
			'true',
		);
		expect(screen.getByTestId('mock-ak-code-block')).toHaveTextContent(editedSource);
	});

	it('keeps wrapping enabled and clears the old error while corrected source renders', async () => {
		const user = userEvent.setup();
		let resolveEdit!: (uri: string) => void;
		mockedRenderMermaidDataUri
			.mockRejectedValueOnce(new Error('Invalid Mermaid syntax'))
			.mockReturnValueOnce(
				new Promise<string>((resolve) => {
					resolveEdit = resolve;
				}),
			);
		const { rerender } = render(blockWithWrap('graph ???'));
		expect(await screen.findByTestId('renderer-mermaid-error')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Turn on wrap' }));
		const wrapButton = screen.getByRole('button', { name: 'Turn off wrap' });

		rerender(blockWithWrap(MERMAID_SOURCE));
		expect(screen.queryByTestId('renderer-mermaid-error')).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Turn off wrap' })).toBe(wrapButton);
		expect(screen.getByTestId('mock-ak-code-block')).toHaveTextContent('A[Start] --> B[End]');

		await act(async () => {
			resolveEdit(LIGHT_DATA_URI);
		});
		expect(screen.getByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);
	});

	it('keeps the previous img mounted while re-rendering on light-to-dark theme change', async () => {
		let resolveDark!: (uri: string) => void;
		mockedRenderMermaidDataUri.mockResolvedValueOnce(LIGHT_DATA_URI).mockReturnValueOnce(
			new Promise<string>((resolve) => {
				resolveDark = resolve;
			}),
		);

		const { rerender } = render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text={MERMAID_SOURCE}
				/>
			</IntlProvider>,
		);

		expect(await screen.findByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);
		expect(mockedRenderMermaidDataUri).toHaveBeenLastCalledWith(MERMAID_SOURCE, 'light');

		mockedUseThemeObserver.mockReturnValue({
			colorMode: 'dark',
		} as ReturnType<typeof useThemeObserver>);

		rerender(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text={MERMAID_SOURCE}
				/>
			</IntlProvider>,
		);

		// Previous diagram stays visible while dark theme renders.
		expect(screen.getByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);
		expect(screen.queryByTestId('mock-ak-code-block')).not.toBeInTheDocument();

		await act(async () => {
			resolveDark(DARK_DATA_URI);
		});

		await waitFor(() => {
			expect(screen.getByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
				'src',
				DARK_DATA_URI,
			);
		});
		expect(mockedRenderMermaidDataUri).toHaveBeenLastCalledWith(MERMAID_SOURCE, 'dark');
	});

	it('stays on stock CodeBlock and skips Mermaid rendering when getDocument returns null (SSR)', () => {
		mockedGetDocument.mockReturnValue(null);

		render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text={MERMAID_SOURCE}
				/>
			</IntlProvider>,
		);

		expect(screen.getByTestId('mock-ak-code-block')).toBeInTheDocument();
		expect(mockedRenderMermaidDataUri).not.toHaveBeenCalled();
	});

	it('recognises mixed-case Mermaid in ADF through ReactRenderer nodeComponents', async () => {
		mockedRenderMermaidDataUri.mockResolvedValue(LIGHT_DATA_URI);

		const adfDocument: DocNode = {
			version: 1,
			type: 'doc',
			content: [
				{
					type: 'codeBlock',
					attrs: { language: 'Mermaid' },
					content: [{ type: 'text', text: MERMAID_SOURCE }],
				},
			],
		};

		render(
			<IntlProvider locale="en">
				<ReactRenderer document={adfDocument} nodeComponents={{ codeBlock: MermaidCodeBlock }} />
			</IntlProvider>,
		);

		expect(await screen.findByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'src',
			LIGHT_DATA_URI,
		);
		expect(mockedRenderMermaidDataUri).toHaveBeenCalledWith(MERMAID_SOURCE, 'light');
	});

	it('includes Mermaid accTitle directive in img alt text when present', async () => {
		mockedRenderMermaidDataUri.mockResolvedValue(LIGHT_DATA_URI);

		render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text={'graph TD\n  accTitle: Release pipeline\n  A --> B'}
				/>
			</IntlProvider>,
		);

		expect(await screen.findByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'alt',
			'Release pipeline. Mermaid diagram. Switch to Source view to read the diagram text.',
		);
	});

	it('ignores empty accTitle lines without capturing the following line', async () => {
		mockedRenderMermaidDataUri.mockResolvedValue(LIGHT_DATA_URI);

		render(
			<IntlProvider locale="en">
				<MermaidCodeBlock
					codeBidiWarningTooltipEnabled={false}
					language={MERMAID_LANGUAGE}
					text={'graph TD\n  accTitle:\n  A --> B'}
				/>
			</IntlProvider>,
		);

		expect(await screen.findByTestId('renderer-mermaid-diagram-img')).toHaveAttribute(
			'alt',
			'Mermaid diagram. Switch to Source view to read the diagram text.',
		);
	});

	it.each([
		[new Error('Mermaid diagram source is empty.'), 'empty'],
		[
			new Error('Mermaid diagram exceeds maximum supported length of 50000 characters.'),
			'too_large',
		],
		[new Error('Lexical error on line 1. Unrecognized text. Graph contents'), 'invalid_syntax'],
		[Object.assign(new Error('Graph contents'), { name: 'UnknownDiagramError' }), 'invalid_syntax'],
		[Object.assign(new Error('Private URL'), { name: 'ChunkLoadError' }), 'chunk_load_failed'],
		[
			new TypeError('Failed to fetch dynamically imported module: private URL'),
			'chunk_load_failed',
		],
		[new Error('Unexpected failure with private data'), 'render_failed'],
	])('reports only the failure category for %s', async (error, reason) => {
		mockedRenderMermaidDataUri.mockRejectedValue(error);
		const fireAnalyticsEvent = jest.fn();
		const analytics = { fireAnalyticsEvent };

		render(
			<AnalyticsContext.Provider value={analytics}>
				{blockWithWrap(MERMAID_SOURCE)}
			</AnalyticsContext.Provider>,
		);

		expect(await screen.findByTestId('renderer-mermaid-error')).toHaveAttribute(
			'data-error-reason',
			reason,
		);
		expect(fireAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(fireAnalyticsEvent).toHaveBeenCalledWith({
			action: 'errored',
			actionSubject: 'renderer',
			actionSubjectId: 'codeBlock',
			eventType: 'operational',
			attributes: { platform: 'web', language: 'mermaid', reason },
		});
	});

	it('reports a failed source once across theme changes and again after an edit', async () => {
		const failure = new Error('Parse error on line 1');
		let rejectDark!: (error: Error) => void;
		mockedRenderMermaidDataUri
			.mockRejectedValueOnce(failure)
			.mockReturnValueOnce(
				new Promise<string>((_, reject) => {
					rejectDark = reject;
				}),
			)
			.mockRejectedValueOnce(failure);
		const analytics = { fireAnalyticsEvent: jest.fn() };
		const block = (text: string) => (
			<AnalyticsContext.Provider value={analytics}>{blockWithWrap(text)}</AnalyticsContext.Provider>
		);
		const { rerender } = render(block('graph ???'));
		expect(await screen.findByTestId('renderer-mermaid-error')).toBeInTheDocument();
		expect(analytics.fireAnalyticsEvent).toHaveBeenCalledTimes(1);

		mockedUseThemeObserver.mockReturnValue({
			colorMode: 'dark',
		} as ReturnType<typeof useThemeObserver>);
		rerender(block('graph ???'));
		expect(mockedRenderMermaidDataUri).toHaveBeenLastCalledWith('graph ???', 'dark');
		await act(async () => {
			rejectDark(failure);
		});
		expect(analytics.fireAnalyticsEvent).toHaveBeenCalledTimes(1);

		rerender(block('graph ????'));
		expect(await screen.findByTestId('renderer-mermaid-error')).toBeInTheDocument();
		expect(analytics.fireAnalyticsEvent).toHaveBeenCalledTimes(2);
	});

	it('uses the latest analytics callback without starting another render', async () => {
		let rejectRender!: (error: Error) => void;
		mockedRenderMermaidDataUri.mockReturnValue(
			new Promise<string>((_, reject) => {
				rejectRender = reject;
			}),
		);
		const initial = { fireAnalyticsEvent: jest.fn() };
		const latest = { fireAnalyticsEvent: jest.fn() };
		const block = blockWithWrap(MERMAID_SOURCE);
		const { rerender } = render(
			<AnalyticsContext.Provider value={initial}>{block}</AnalyticsContext.Provider>,
		);
		rerender(<AnalyticsContext.Provider value={latest}>{block}</AnalyticsContext.Provider>);

		rejectRender(new Error('Render failed'));
		expect(await screen.findByTestId('renderer-mermaid-error')).toBeInTheDocument();

		expect(mockedRenderMermaidDataUri).toHaveBeenCalledTimes(1);
		expect(initial.fireAnalyticsEvent).not.toHaveBeenCalled();
		expect(latest.fireAnalyticsEvent).toHaveBeenCalledTimes(1);
	});
});
