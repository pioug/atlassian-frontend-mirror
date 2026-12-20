jest.mock('@atlaskit/react-ufo/interaction-metrics', () => ({
	...jest.requireActual('@atlaskit/react-ufo/interaction-metrics'),
	abortAll: jest.fn(),
}));

import React from 'react';

import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import { PanelType } from '@atlaskit/adf-schema/panel';
import { defaultSchema, getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import { abortAll } from '@atlaskit/react-ufo/interaction-metrics';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import { nodes } from '../../../../entry-points/nodes-default';
import { Doc } from '../../../../react/nodes';
import Panel from '../../../../react/nodes/panel';
import { CollapsibleHeadingsProvider, useCollapsibleHeading } from '../../../collapsible-headings';
import { buildTopLevelHeadingSections } from '../../../collapsible-headings-section-model';
import { RendererFunctionalComponent as Renderer } from '../../index';
import { RendererStyleContainer } from '../../RendererStyleContainer';
import type { RendererAppearance } from '../../types';

const documentWithHeadingSections: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Alpha' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Alpha content' }],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Beta' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Beta content' }],
		},
		{
			type: 'heading',
			attrs: { level: 3 },
			content: [{ type: 'text', text: 'Gamma' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Gamma content' }],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Delta' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Delta content' }],
		},
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Omega' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Omega content' }],
		},
	],
};

const documentWithTableSectionContent: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Rich content section' }],
		},
		{
			type: 'table',
			attrs: { isNumberColumnEnabled: false, layout: 'default' },
			content: [
				{
					type: 'tableRow',
					content: [
						{
							type: 'tableCell',
							attrs: {},
							content: [
								{
									type: 'paragraph',
									content: [{ type: 'text', text: 'Table section content' }],
								},
							],
						},
					],
				},
			],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Following section' }],
		},
	],
};

const documentWithEmptyHeadingSections: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Empty section' }],
		},
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Section with content' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Only collapsible content' }],
		},
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Empty final section' }],
		},
	],
};

const progressiveDocument: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Progressive heading' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Initial progressive content' }],
		},
	],
};

const panelDocument: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Panel section heading' }],
		},
		{
			type: 'panel',
			attrs: { panelType: PanelType.INFO },
			content: [
				{
					type: 'paragraph',
					content: [{ type: 'text', text: 'Panel section content' }],
				},
			],
		},
		{
			type: 'heading',
			attrs: { level: 2 },
			content: [{ type: 'text', text: 'Following panel section' }],
		},
	],
};

const multipleRendererDocumentsDocument: DocNode = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'First renderer heading' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'First renderer content' }],
		},
		{
			type: 'heading',
			attrs: { level: 1 },
			content: [{ type: 'text', text: 'Second renderer heading' }],
		},
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'Second renderer content' }],
		},
	],
};

function getHeadingPosition(
	sections: ReadonlyArray<{ headingPos: number }>,
	index: number,
): number {
	const headingPos = sections[index]?.headingPos;
	if (headingPos === undefined) {
		throw new Error(`Expected heading section at index ${index}`);
	}
	return headingPos;
}

const progressivePmDocument = defaultSchema.nodeFromJSON(progressiveDocument);
const progressiveHeadingPos = getHeadingPosition(
	buildTopLevelHeadingSections(progressivePmDocument),
	0,
);
const panelPmDocument = defaultSchema.nodeFromJSON(panelDocument);
const panelSections = buildTopLevelHeadingSections(panelPmDocument);
const panelHeadingPos = getHeadingPosition(panelSections, 0);
const panelFollowingHeadingPos = getHeadingPosition(panelSections, 1);
const multipleRendererDocumentsPmDocument = defaultSchema.nodeFromJSON(
	multipleRendererDocumentsDocument,
);
const multipleRendererDocumentSections = buildTopLevelHeadingSections(
	multipleRendererDocumentsPmDocument,
);
const firstRendererHeadingPos = getHeadingPosition(multipleRendererDocumentSections, 0);
const secondRendererHeadingPos = getHeadingPosition(multipleRendererDocumentSections, 1);

function getDirectRendererChild(element: HTMLElement): HTMLElement | null {
	const rendererDocument = element.closest<HTMLElement>('.ak-renderer-document');
	let currentElement: HTMLElement | null = element;

	while (currentElement && currentElement.parentElement !== rendererDocument) {
		currentElement = currentElement.parentElement;
	}

	return currentElement?.parentElement === rendererDocument ? currentElement : null;
}

function renderRenderer({
	appearance = 'full-page',
	allowCollapsibleHeadings = true,
	allowHeadingAnchorLinks,
	createAnalyticsEvent,
	document = documentWithHeadingSections,
}: {
	allowCollapsibleHeadings?: boolean;
	allowHeadingAnchorLinks?: boolean;
	appearance?: RendererAppearance;
	createAnalyticsEvent?: CreateUIAnalyticsEvent;
	document?: DocNode;
} = {}) {
	return render(
		<RendererWithIntl
			allowCollapsibleHeadings={allowCollapsibleHeadings}
			allowHeadingAnchorLinks={allowHeadingAnchorLinks}
			appearance={appearance}
			createAnalyticsEvent={createAnalyticsEvent}
			document={document}
		/>,
	);
}

function RendererWithIntl({
	appearance = 'full-page',
	allowCollapsibleHeadings = true,
	allowHeadingAnchorLinks,
	createAnalyticsEvent,
	document = documentWithHeadingSections,
}: {
	allowCollapsibleHeadings?: boolean;
	allowHeadingAnchorLinks?: boolean;
	appearance?: RendererAppearance;
	createAnalyticsEvent?: CreateUIAnalyticsEvent;
	document?: DocNode;
}) {
	return (
		<IntlProvider locale="en">
			<Renderer
				nodeComponents={nodes}
				allowCollapsibleHeadings={allowCollapsibleHeadings}
				allowHeadingAnchorLinks={allowHeadingAnchorLinks}
				appearance={appearance}
				createAnalyticsEvent={createAnalyticsEvent}
				document={document}
			/>
		</IntlProvider>
	);
}

function ProgressiveRendererToggle({
	onRender,
}: {
	onRender?: (collapsibleHeading: ReturnType<typeof useCollapsibleHeading>) => void;
} = {}) {
	const collapsibleHeading = useCollapsibleHeading(progressiveHeadingPos, true);

	React.useEffect(() => {
		onRender?.(collapsibleHeading);
	});

	return <button onClick={collapsibleHeading?.toggle}>Toggle progressive heading</button>;
}

function ProgressiveRendererHarness({
	onRender,
}: {
	onRender?: (collapsibleHeading: ReturnType<typeof useCollapsibleHeading>) => void;
} = {}) {
	const rendererRef = React.useRef<HTMLDivElement>(null);

	return (
		<RendererStyleContainer
			allowColumnSorting={false}
			allowNestedHeaderLinks={false}
			appearance="full-page"
			innerRef={rendererRef}
			useBlockRenderForCodeBlock
		>
			<CollapsibleHeadingsProvider
				isEnabled
				pmDocument={progressivePmDocument}
				rendererRef={rendererRef}
			>
				<ProgressiveRendererToggle onRender={onRender} />
				<Doc>
					<h1 data-renderer-start-pos={progressiveHeadingPos}>Progressive heading</h1>
					<p>Initial progressive content</p>
				</Doc>
			</CollapsibleHeadingsProvider>
		</RendererStyleContainer>
	);
}

function PanelRendererHarness() {
	const rendererRef = React.useRef<HTMLDivElement>(null);

	return (
		<RendererStyleContainer
			allowColumnSorting={false}
			allowNestedHeaderLinks={false}
			appearance="full-page"
			innerRef={rendererRef}
			useBlockRenderForCodeBlock
		>
			<CollapsibleHeadingsProvider isEnabled pmDocument={panelPmDocument} rendererRef={rendererRef}>
				<ProgressiveRendererToggle />
				<Doc>
					<h2 data-renderer-start-pos={panelHeadingPos}>Panel section heading</h2>
					<Panel panelType={PanelType.INFO}>
						<p>Panel section content</p>
					</Panel>
					<h2 data-renderer-start-pos={panelFollowingHeadingPos}>Following panel section</h2>
				</Doc>
			</CollapsibleHeadingsProvider>
		</RendererStyleContainer>
	);
}

function MultipleRendererDocumentsToggle({ label, startPos }: { label: string; startPos: number }) {
	const collapsibleHeading = useCollapsibleHeading(startPos, true);
	return <button onClick={collapsibleHeading?.toggle}>{label}</button>;
}

function MultipleRendererDocumentsHarness() {
	const rendererRef = React.useRef<HTMLDivElement>(null);

	return (
		<div ref={rendererRef}>
			<CollapsibleHeadingsProvider
				isEnabled
				pmDocument={multipleRendererDocumentsPmDocument}
				rendererRef={rendererRef}
			>
				<MultipleRendererDocumentsToggle
					label="Toggle first heading"
					startPos={firstRendererHeadingPos}
				/>
				<MultipleRendererDocumentsToggle
					label="Toggle second heading"
					startPos={secondRendererHeadingPos}
				/>
				<Doc>
					<h1 data-renderer-start-pos={firstRendererHeadingPos}>First renderer heading</h1>
					<p>First renderer content</p>
				</Doc>
				<Doc>
					<h1 data-renderer-start-pos={secondRendererHeadingPos}>Second renderer heading</h1>
					<p>Second renderer content</p>
				</Doc>
			</CollapsibleHeadingsProvider>
		</div>
	);
}

let originalBeforeMatchDescriptor: PropertyDescriptor | undefined;

beforeAll(() => {
	originalBeforeMatchDescriptor = Object.getOwnPropertyDescriptor(document.body, 'onbeforematch');
	Object.defineProperty(document.body, 'onbeforematch', {
		configurable: true,
		value: null,
	});
});

afterAll(() => {
	if (originalBeforeMatchDescriptor) {
		Object.defineProperty(document.body, 'onbeforematch', originalBeforeMatchDescriptor);
	} else {
		delete (document.body as unknown as { onbeforematch?: unknown }).onbeforematch;
	}
});

describe('collapsible headings', () => {
	it('fires analytics with the resulting state when a heading is toggled', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const createAnalyticsEvent: CreateUIAnalyticsEvent = jest.fn(
			() => ({ fire: jest.fn() }) as unknown as UIAnalyticsEvent,
		);
		renderRenderer({ createAnalyticsEvent });

		await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(screen.getAllByRole('button', { name: 'Collapse section' })[0]);

		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			action: 'toggled',
			actionSubject: 'heading',
			attributes: {
				expanded: false,
				headingLevel: 1,
				mode: 'renderer',
				platform: 'web',
			},
			eventType: 'track',
		});

		await userEvent.click(screen.getByRole('button', { name: 'Expand section' }));

		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			action: 'toggled',
			actionSubject: 'heading',
			attributes: {
				expanded: true,
				headingLevel: 1,
				mode: 'renderer',
				platform: 'web',
			},
			eventType: 'track',
		});
	});

	it('builds top-level section ranges from the document model', () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const pmDocument = defaultSchema.nodeFromJSON(documentWithHeadingSections);
		const sections = buildTopLevelHeadingSections(pmDocument);

		expect(sections.map(({ level }) => level)).toEqual([1, 2, 3, 2, 1]);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(sections[0].to).toBe(sections[4].headingPos);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(sections[1].to).toBe(sections[3].headingPos);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(sections[2].to).toBe(sections[3].headingPos);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(sections[3].to).toBe(sections[4].headingPos);
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(sections[4].to).toBe(pmDocument.content.size + 1);
		expect(sections.every(({ contentFrom, headingPos }) => contentFrom > headingPos)).toBe(true);
	});

	it('keeps hook results stable until the collapse state changes', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const observedStates: ReturnType<typeof useCollapsibleHeading>[] = [];
		const onRender = (collapsibleHeading: ReturnType<typeof useCollapsibleHeading>) => {
			observedStates.push(collapsibleHeading);
		};
		const { rerender } = render(<ProgressiveRendererHarness onRender={onRender} />);

		await waitFor(() => {
			expect(observedStates[observedStates.length - 1]).not.toBeNull();
		});
		const initialState = observedStates[observedStates.length - 1];
		const observedRenderCount = observedStates.length;

		rerender(<ProgressiveRendererHarness onRender={onRender} />);

		await waitFor(() => {
			expect(observedStates.length).toBeGreaterThan(observedRenderCount);
		});
		expect(observedStates[observedStates.length - 1]).toBe(initialState);

		act(() => initialState?.toggle());

		await waitFor(() => {
			expect(observedStates[observedStates.length - 1]?.isCollapsed).toBe(true);
		});
		const collapsedState = observedStates[observedStates.length - 1];
		expect(collapsedState).not.toBe(initialState);
		expect(collapsedState?.toggle).toBe(initialState?.toggle);
	});

	it('preserves collapsed sections when the renderer rerenders an equivalent document', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const { rerender } = renderRenderer();
		const betaHeading = screen.getByRole('heading', { name: 'Beta' });
		const betaContent = screen.getByText('Beta content').closest('p');
		if (!betaContent) {
			throw new Error('Expected Beta content to be rendered in a paragraph');
		}

		await userEvent.hover(betaHeading);
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(screen.getAllByRole('button', { name: 'Collapse section' })[1]);
		await waitFor(() => expect(betaContent).toHaveAttribute('hidden', 'until-found'));

		rerender(<RendererWithIntl document={{ ...documentWithHeadingSections }} />);

		await waitFor(() =>
			expect(screen.getByText('Beta content').closest('p')).toHaveAttribute(
				'hidden',
				'until-found',
			),
		);
		expect(screen.getByRole('button', { name: 'Expand section' })).toHaveAttribute(
			'aria-expanded',
			'false',
		);
	});

	it('preserves multiple collapsed sections after another renderer evicts the schema cache', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');
		const { rerender } = renderRenderer();
		for (const name of ['Beta', 'Delta']) {
			const heading = screen.getByRole('heading', { name });
			const button = getDirectRendererChild(heading)?.querySelector('button');
			if (!button) {
				throw new Error(`Expected a collapse button for ${name}`);
			}
			await userEvent.hover(heading);
			await userEvent.click(button);
		}
		expect(screen.getAllByRole('button', { name: 'Expand section' })).toHaveLength(2);

		// A nested renderer requesting stage0 evicts the shared, single-entry schema cache.
		getSchemaBasedOnStage('stage0');
		rerender(<RendererWithIntl document={{ ...documentWithHeadingSections }} />);

		expect(screen.getAllByRole('button', { name: 'Expand section' })).toHaveLength(2);
		for (const name of ['Beta', 'Delta']) {
			expect(screen.getByText(`${name} content`).closest('p')).toHaveAttribute(
				'hidden',
				'until-found',
			);
		}
		const omegaHeading = screen.getByRole('heading', { name: 'Omega' });
		const omegaButton = getDirectRendererChild(omegaHeading)?.querySelector('button');
		if (!omegaButton) {
			throw new Error('Expected a collapse button for Omega');
		}
		await userEvent.hover(omegaHeading);
		await userEvent.click(omegaButton);
		expect(screen.getAllByRole('button', { name: 'Expand section' })).toHaveLength(3);
	});

	it('resets collapsed sections when document content changes across schema instances', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');
		const { rerender } = renderRenderer();
		await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(screen.getAllByRole('button', { name: 'Collapse section' })[0]);
		expect(screen.getByRole('button', { name: 'Expand section' })).toBeInTheDocument();

		getSchemaBasedOnStage('stage0');
		rerender(<RendererWithIntl document={documentWithEmptyHeadingSections} />);

		expect(screen.queryByRole('button', { name: 'Expand section' })).not.toBeInTheDocument();
		expect(screen.getByText('Only collapsible content').closest('p')).not.toHaveAttribute('hidden');
	});

	it('does not render controls when collapsible headings are not allowed', () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer({ allowCollapsibleHeadings: false });

		expect(screen.queryByRole('button', { name: 'Collapse section' })).not.toBeInTheDocument();
	});

	it('does not render controls outside the supported appearances', () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer({ appearance: 'comment' });

		expect(screen.queryByRole('button', { name: 'Collapse section' })).not.toBeInTheDocument();
	});

	it('does not collapse an empty heading at the same level', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer({ document: documentWithEmptyHeadingSections });

		const sectionContent = screen.getByText('Only collapsible content').closest('p');
		const emptyFollowingHeading = getDirectRendererChild(
			screen.getByRole('heading', { name: 'Empty final section' }),
		);
		if (!sectionContent || !emptyFollowingHeading) {
			throw new Error('Expected section content and the following heading to be rendered');
		}

		await userEvent.hover(screen.getByRole('heading', { name: 'Section with content' }));
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(screen.getAllByRole('button', { name: 'Collapse section' })[1]);

		await waitFor(() => expect(sectionContent).toHaveAttribute('hidden', 'until-found'));
		expect(emptyFollowingHeading).not.toHaveAttribute('hidden');
	});

	it.each(['full-page', 'full-width', 'max'] as const)(
		'renders controls in the %s appearance',
		(appearance) => {
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer({ appearance });

			expect(screen.getAllByRole('button', { name: 'Collapse section' })).not.toHaveLength(0);
		},
	);

	it('shows the toggle for keyboard focus', () => {
		failGate('platform_editor_collapsible_headings_css_hover');
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer();

		const button = screen.getAllByRole('button', { name: 'Collapse section' })[1];
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const buttonContainer = button.parentElement;
		if (!buttonContainer) {
			throw new Error('Expected the collapse button to have a container');
		}
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const matches = button.matches.bind(button);
		const matchesSpy = jest
			// @ts-expect-error TS2769: current noUncheckedIndexedAccess diagnostic.
			.spyOn(button, 'matches')
			// @ts-expect-error TS2339/TS7006: current noUncheckedIndexedAccess diagnostic.
			.mockImplementation((selector) => (selector === ':focus-visible' ? true : matches(selector)));

		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		fireEvent.focus(button);

		expect(buttonContainer).not.toHaveCompiledCss('opacity', '0');

		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		fireEvent.blur(button);

		expect(buttonContainer).toHaveCompiledCss('opacity', '0');
		matchesSpy.mockRestore();
	});

	it('hides an expanded toggle after the pointer leaves the heading', async () => {
		failGate('platform_editor_collapsible_headings_css_hover');
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer();

		const heading = screen.getByRole('heading', { name: 'Beta' });
		const button = screen.getAllByRole('button', { name: 'Collapse section' })[1];
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const buttonContainer = button.parentElement;
		if (!buttonContainer) {
			throw new Error('Expected the collapse button to have a container');
		}
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const matches = button.matches.bind(button);
		const matchesSpy = jest
			// @ts-expect-error TS2769: current noUncheckedIndexedAccess diagnostic.
			.spyOn(button, 'matches')
			// @ts-expect-error TS2339/TS7006: current noUncheckedIndexedAccess diagnostic.
			.mockImplementation((selector) =>
				selector === ':focus-visible' ? false : matches(selector),
			);

		await userEvent.hover(heading);
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(button);
		await userEvent.unhover(heading);

		expect(buttonContainer).not.toHaveCompiledCss('opacity', '0');

		await userEvent.hover(heading);
		await userEvent.click(screen.getByRole('button', { name: 'Expand section' }));
		await userEvent.unhover(heading);

		expect(buttonContainer).toHaveCompiledCss('opacity', '0');
		matchesSpy.mockRestore();
	});

	describe('with the CSS hover gate on', () => {
		const cssHoverHiddenOpacity = 'var(--ak-renderer-collapsible-heading-toggle-opacity,0)';

		it('shows the toggle for keyboard focus', () => {
			passGate('platform_editor_collapsible_headings_css_hover');
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer();

			const button = screen.getAllByRole('button', { name: 'Collapse section' })[1];
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			const buttonContainer = button.parentElement;
			if (!buttonContainer) {
				throw new Error('Expected the collapse button to have a container');
			}
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			const matches = button.matches.bind(button);
			const matchesSpy = jest
				// @ts-expect-error TS2769: current noUncheckedIndexedAccess diagnostic.
				.spyOn(button, 'matches')
				// @ts-expect-error TS2339/TS7006: current noUncheckedIndexedAccess diagnostic.
				.mockImplementation((selector) =>
					selector === ':focus-visible' ? true : matches(selector),
				);

			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			fireEvent.focus(button);

			expect(buttonContainer).not.toHaveCompiledCss('opacity', cssHoverHiddenOpacity);

			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			fireEvent.blur(button);

			expect(buttonContainer).toHaveCompiledCss('opacity', cssHoverHiddenOpacity);
			matchesSpy.mockRestore();
		});

		it('leaves an expanded toggle to CSS hover after a mouse click', async () => {
			passGate('platform_editor_collapsible_headings_css_hover');
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer();

			const heading = screen.getByRole('heading', { name: 'Beta' });
			const wrapper = heading.parentElement;
			const button = screen.getAllByRole('button', { name: 'Collapse section' })[1];
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			const buttonContainer = button.parentElement;
			if (!wrapper || !buttonContainer) {
				throw new Error('Expected the heading wrapper and the collapse button container');
			}
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			const matches = button.matches.bind(button);
			const matchesSpy = jest
				// @ts-expect-error TS2769: current noUncheckedIndexedAccess diagnostic.
				.spyOn(button, 'matches')
				// @ts-expect-error TS2339/TS7006: current noUncheckedIndexedAccess diagnostic.
				.mockImplementation((selector) =>
					selector === ':focus-visible' ? false : matches(selector),
				);

			await userEvent.hover(heading);
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			await userEvent.click(button);
			await userEvent.click(screen.getByRole('button', { name: 'Expand section' }));
			await userEvent.unhover(heading);

			// The clicked button keeps focus, but mouse focus must not keep the toggle visible.
			expect(buttonContainer).toHaveCompiledCss('opacity', cssHoverHiddenOpacity);
			expect(wrapper).toHaveCompiledCss('--ak-renderer-collapsible-heading-toggle-opacity', '1', {
				target: ':hover',
			});
			expect(wrapper).not.toHaveCompiledCss(
				'--ak-renderer-collapsible-heading-toggle-opacity',
				'1',
				{ target: ':focus-within' },
			);
			matchesSpy.mockRestore();
		});
	});

	it('collapses until the next top-level heading of an equal or greater size', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const { container } = renderRenderer();
		await expect(container).toBeAccessible();

		const betaContent = screen.getByText('Beta content');
		const gammaHeading = screen.getByRole('heading', { name: 'Gamma' });
		const gammaContent = screen.getByText('Gamma content');
		const deltaHeading = screen.getByRole('heading', { name: 'Delta' });
		const alphaContent = screen.getByText('Alpha content');
		const betaHeading = screen.getByRole('heading', { name: 'Beta' });
		const betaButton = screen.getAllByRole('button', { name: 'Collapse section' })[1];

		expect(betaButton).toHaveAttribute('aria-expanded', 'true');

		await userEvent.hover(betaHeading);
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(betaButton);

		await waitFor(() => expect(betaContent.closest('p')).toHaveAttribute('hidden', 'until-found'));
		expect(getDirectRendererChild(gammaHeading)).toHaveAttribute('hidden', 'until-found');
		expect(gammaContent.closest('p')).toHaveAttribute('hidden', 'until-found');
		expect(getDirectRendererChild(deltaHeading)).not.toHaveAttribute('hidden');
		expect(alphaContent.closest('p')).not.toHaveAttribute('hidden');

		const expandBetaButton = screen.getByRole('button', { name: 'Expand section' });
		expect(expandBetaButton).toHaveAttribute('aria-expanded', 'false');

		await userEvent.click(expandBetaButton);
		await waitFor(() => expect(betaContent.closest('p')).not.toHaveAttribute('hidden'));
	});

	it('tracks every collapsed ancestor of nested section content', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer();

		const alphaHeading = screen.getByRole('heading', { name: 'Alpha' });
		const betaHeading = screen.getByRole('heading', { name: 'Beta' });
		const betaContent = screen.getByText('Beta content').closest('p');
		const alphaButton = getDirectRendererChild(alphaHeading)?.querySelector('button');
		const betaButton = getDirectRendererChild(betaHeading)?.querySelector('button');
		const alphaPosition = Number(alphaHeading.getAttribute('data-renderer-start-pos'));
		const betaPosition = Number(betaHeading.getAttribute('data-renderer-start-pos'));
		if (!alphaButton || !betaButton || !betaContent) {
			throw new Error('Expected collapsible headings and nested section content');
		}

		await userEvent.hover(betaHeading);
		await userEvent.click(betaButton);
		await userEvent.hover(alphaHeading);
		await userEvent.click(alphaButton);

		await waitFor(() =>
			expect(betaContent).toHaveAttribute(
				'data-renderer-collapsed-content-owners',
				`${alphaPosition},${betaPosition}`,
			),
		);

		await userEvent.click(alphaButton);
		await waitFor(() =>
			expect(betaContent).toHaveAttribute(
				'data-renderer-collapsed-content-owners',
				String(betaPosition),
			),
		);
	});

	it('expands a collapsed section when browser Find reveals a matching heading', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer();

		const betaContent = screen.getByText('Beta content').closest('p');
		const gammaHeadingWrapper = getDirectRendererChild(
			screen.getByRole('heading', { name: 'Gamma' }),
		);
		if (!betaContent) {
			throw new Error('Expected Beta content to be rendered in a paragraph');
		}
		if (!gammaHeadingWrapper) {
			throw new Error('Expected Gamma to have a collapsible heading wrapper');
		}

		await userEvent.hover(screen.getByRole('heading', { name: 'Beta' }));
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(screen.getAllByRole('button', { name: 'Collapse section' })[1]);
		await waitFor(() => expect(gammaHeadingWrapper).toHaveAttribute('hidden', 'until-found'));
		expect(window.getComputedStyle(gammaHeadingWrapper).display).toBe('block');

		act(() => {
			gammaHeadingWrapper.dispatchEvent(new Event('beforematch'));
		});

		await waitFor(() => expect(betaContent).not.toHaveAttribute('hidden'));
		expect(screen.queryByRole('button', { name: 'Expand section' })).not.toBeInTheDocument();
	});

	it('hides a table renderer container within a collapsed section', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		renderRenderer({ document: documentWithTableSectionContent });

		const tableContainer = getDirectRendererChild(screen.getByText('Table section content'));
		const collapseButton = screen.getAllByRole('button', { name: 'Collapse section' })[0];

		expect(tableContainer).not.toBeNull();
		if (!tableContainer) {
			throw new Error('Expected the table content to have a direct renderer container');
		}

		await userEvent.hover(screen.getByRole('heading', { name: 'Rich content section' }));
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		await userEvent.click(collapseButton);

		await waitFor(() => expect(tableContainer).toHaveAttribute('hidden', 'until-found'));
		expect(tableContainer).toHaveAttribute('data-renderer-collapsed-content-owners');
	});

	it('hides a panel renderer container within a collapsed section', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		render(<PanelRendererHarness />);

		const panelContainer = getDirectRendererChild(screen.getByText('Panel section content'));
		expect(panelContainer).not.toBeNull();
		if (!panelContainer) {
			throw new Error('Expected the panel content to have a direct renderer container');
		}

		const toggleButton = screen.getByRole('button', { name: 'Toggle progressive heading' });
		await userEvent.click(toggleButton);

		await waitFor(() => expect(panelContainer).toHaveAttribute('hidden', 'until-found'));
		expect(panelContainer).toHaveAttribute(
			'data-renderer-collapsed-content-owners',
			String(panelHeadingPos),
		);

		await userEvent.click(toggleButton);
		await waitFor(() => expect(panelContainer).not.toHaveAttribute('hidden'));
		expect(window.getComputedStyle(panelContainer).display).toBe('flex');
	});

	it('does not add controls to headings nested in renderer content', () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		const documentWithNestedHeading: DocNode = {
			type: 'doc',
			version: 1,
			content: [
				{
					type: 'heading',
					attrs: { level: 1 },
					content: [{ type: 'text', text: 'Top-level heading' }],
				},
				{
					type: 'layoutSection',
					content: [
						{
							type: 'layoutColumn',
							attrs: { width: 100 },
							content: [
								{
									type: 'heading',
									attrs: { level: 2 },
									content: [{ type: 'text', text: 'Nested heading' }],
								},
							],
						},
					],
				},
			],
		};

		renderRenderer({ document: documentWithNestedHeading });

		expect(screen.getAllByRole('button', { name: 'Collapse section' })).toHaveLength(1);
	});

	it('hides content inserted after a progressively rendered section is collapsed', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		render(<ProgressiveRendererHarness />);
		await userEvent.click(screen.getByRole('button', { name: 'Toggle progressive heading' }));

		const rendererDocument = screen
			.getByText('Initial progressive content')
			.closest<HTMLElement>('.ak-renderer-document');
		expect(rendererDocument).not.toBeNull();
		if (!rendererDocument) {
			return;
		}
		const progressivelyInsertedContent = rendererDocument.ownerDocument.createElement('p');
		progressivelyInsertedContent.textContent = 'Later progressive content';

		act(() => {
			rendererDocument.appendChild(progressivelyInsertedContent);
		});

		await waitFor(() =>
			expect(progressivelyInsertedContent).toHaveAttribute('hidden', 'until-found'),
		);
		expect(progressivelyInsertedContent).toHaveAttribute(
			'data-renderer-collapsed-content-owners',
			String(progressiveHeadingPos),
		);
	});

	it('collapses headings in every renderer document within the provider', async () => {
		mockExpEnabled('platform_editor_collapsible_headings');

		render(<MultipleRendererDocumentsHarness />);

		await userEvent.click(screen.getByRole('button', { name: 'Toggle second heading' }));

		await waitFor(() =>
			expect(screen.getByText('Second renderer content').closest('p')).toHaveAttribute(
				'hidden',
				'until-found',
			),
		);
		expect(screen.getByText('First renderer content').closest('p')).not.toHaveAttribute('hidden');
	});

	describe('empty section toggle', () => {
		it('allows collapsing empty sections', async () => {
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer({ document: documentWithEmptyHeadingSections });

			// All three headings have collapse controls, including empty sections
			expect(screen.getAllByRole('button', { name: 'Collapse section' })).toHaveLength(3);
		});

		it('preserves empty final section collapsed state when toggling', async () => {
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer({ document: documentWithEmptyHeadingSections });

			const emptyFinalHeading = screen.getByRole('heading', { name: 'Empty final section' });
			const collapseButtons = screen.getAllByRole('button', { name: 'Collapse section' });
			const emptyFinalButton = collapseButtons[2];

			// Collapse the empty final section
			await userEvent.hover(emptyFinalHeading);
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			await userEvent.click(emptyFinalButton);

			await waitFor(() => expect(emptyFinalButton).toHaveAttribute('aria-expanded', 'false'));

			// Expand it again
			const expandButton = screen.getByRole('button', { name: 'Expand section' });
			await userEvent.click(expandButton);

			await waitFor(() => expect(emptyFinalButton).toHaveAttribute('aria-expanded', 'true'));
		});

		it('toggles aria-expanded for consecutive same-level headings with no adjacent content hidden', async () => {
			mockExpEnabled('platform_editor_collapsible_headings');

			renderRenderer({ document: documentWithEmptyHeadingSections });

			const emptySectionHeading = screen.getByRole('heading', { name: 'Empty section' });
			const collapseButtons = screen.getAllByRole('button', { name: 'Collapse section' });

			// Empty section has a toggle
			const emptySectionButton = collapseButtons[0];
			// Section with content has button
			const sectionWithContentButton = collapseButtons[1];

			expect(emptySectionButton).toHaveAttribute('aria-expanded', 'true');
			expect(sectionWithContentButton).toHaveAttribute('aria-expanded', 'true');

			// Collapse empty section
			await userEvent.hover(emptySectionHeading);
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			await userEvent.click(emptySectionButton);

			await waitFor(() => expect(emptySectionButton).toHaveAttribute('aria-expanded', 'false'));

			// No adjacent content should be hidden since there's nothing between consecutive headings
			const onlyCollapsibleContent = screen.getByText('Only collapsible content');
			expect(onlyCollapsibleContent.closest('p')).not.toHaveAttribute('hidden');

			// Expand it back
			const expandButton = screen.getByRole('button', { name: 'Expand section' });
			await userEvent.click(expandButton);

			await waitFor(() => expect(emptySectionButton).toHaveAttribute('aria-expanded', 'true'));
		});

		it('retains parent and nested empty child state after collapse', async () => {
			mockExpEnabled('platform_editor_collapsible_headings');

			const documentWithNestedEmpty: DocNode = {
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'heading',
						attrs: { level: 1 },
						content: [{ type: 'text', text: 'Parent heading' }],
					},
					{
						type: 'heading',
						attrs: { level: 2 },
						content: [{ type: 'text', text: 'Empty child' }],
					},
					{
						type: 'heading',
						attrs: { level: 1 },
						content: [{ type: 'text', text: 'Following parent' }],
					},
				],
			};

			renderRenderer({ document: documentWithNestedEmpty });

			const parentButton = screen.getAllByRole('button', { name: 'Collapse section' })[0];
			const parentHeading = screen.getByRole('heading', { name: 'Parent heading' });
			const childHeading = screen.getByRole('heading', { name: 'Empty child' });
			const childButton = getDirectRendererChild(childHeading)?.querySelector('button');

			expect(childButton).not.toBeNull();

			// Collapse parent
			await userEvent.hover(parentHeading);
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			await userEvent.click(parentButton);

			await waitFor(() => expect(parentButton).toHaveAttribute('aria-expanded', 'false'));

			// Child heading should be hidden but still retain its collapsed state
			const childHeadingWrapper = getDirectRendererChild(childHeading);
			expect(childHeadingWrapper).toHaveAttribute('hidden', 'until-found');

			// Expand parent
			const expandParentButton = screen.getByRole('button', { name: 'Expand section' });
			await userEvent.click(expandParentButton);

			await waitFor(() => expect(parentButton).toHaveAttribute('aria-expanded', 'true'));

			// Child heading should now be visible with its own toggle still available
			expect(getDirectRendererChild(childHeading)).not.toHaveAttribute('hidden');
			expect(childButton).toHaveAttribute('aria-expanded', 'true');
		});
	});

	describe('TTVC fixes (platform_editor_collapsible_headings_vc_fix)', () => {
		const getWrapperClassMutations = (records: MutationRecord[]) =>
			records.filter(
				(record) =>
					record.type === 'attributes' &&
					record.attributeName === 'class' &&
					record.target instanceof HTMLElement &&
					record.target.classList.contains('renderer-heading-wrapper'),
			);

		const renderAndCollectWrapperClassMutations = () => {
			const container = document.createElement('div');
			document.body.appendChild(container);
			const observer = new MutationObserver(() => {});
			observer.observe(container, { attributes: true, attributeFilter: ['class'], subtree: true });

			const result = render(<RendererWithIntl />, { container });
			const records = observer.takeRecords();
			observer.disconnect();

			return { records: getWrapperClassMutations(records), result };
		};

		beforeEach(() => {
			mockExpEnabled('platform_editor_collapsible_headings');
			jest.mocked(abortAll).mockClear();
		});

		it.each([true, false])(
			'aborts TTVC when hovering a collapsible heading (vc fix gate on: %s)',
			async (isGateOn) => {
				if (isGateOn) {
					passGate('platform_editor_collapsible_headings_vc_fix');
				} else {
					failGate('platform_editor_collapsible_headings_vc_fix');
				}
				failGate('platform_editor_collapsible_headings_css_hover');
				renderRenderer();

				await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));

				expect(abortAll).toHaveBeenCalledWith('new_interaction');
			},
		);

		it('reveals the toggle on hover without any DOM change when the CSS hover gate is on', async () => {
			passGate('platform_editor_collapsible_headings_css_hover');
			passGate('platform_editor_collapsible_headings_vc_fix');
			const { container } = renderRenderer();
			const toggle = screen.getAllByRole('button', { name: 'Collapse section' })[0];
			const observer = new MutationObserver(() => {});
			observer.observe(container, { attributes: true, childList: true, subtree: true });

			await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));
			await userEvent.unhover(screen.getByRole('heading', { name: 'Alpha' }));

			const records = observer.takeRecords();
			observer.disconnect();
			expect(records).toHaveLength(0);
			expect(screen.getAllByRole('button', { name: 'Collapse section' })[0]).toBe(toggle);
		});

		it('does not abort TTVC on hover when the CSS hover gate is on', async () => {
			passGate('platform_editor_collapsible_headings_css_hover');
			renderRenderer();

			await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));

			expect(abortAll).not.toHaveBeenCalled();
		});

		const getHeadingWrapper = (name: string) => {
			const wrapper = screen.getByRole('heading', { name }).closest('.renderer-heading-wrapper');
			if (!(wrapper instanceof HTMLElement)) {
				throw new Error(`No heading wrapper for ${name}`);
			}
			return wrapper;
		};

		it('aborts TTVC only from the heading, not the toggle gutter, when anchor links are on and the CSS hover gate is on', async () => {
			passGate('platform_editor_collapsible_headings_css_hover');
			passGate('platform_editor_collapsible_headings_vc_fix');
			renderRenderer({ allowHeadingAnchorLinks: true });

			await userEvent.hover(getHeadingWrapper('Alpha'));
			expect(abortAll).not.toHaveBeenCalled();

			await userEvent.hover(screen.getByRole('heading', { name: 'Alpha' }));
			expect(abortAll).toHaveBeenCalledWith('new_interaction');
		});

		it('aborts TTVC from the toggle gutter when anchor links are on and the CSS hover gate is off', async () => {
			failGate('platform_editor_collapsible_headings_css_hover');
			passGate('platform_editor_collapsible_headings_vc_fix');
			renderRenderer({ allowHeadingAnchorLinks: true });

			await userEvent.hover(getHeadingWrapper('Alpha'));

			expect(abortAll).toHaveBeenCalledWith('new_interaction');
		});

		it('keeps heading wrapper classes stable after mount when the gate is on', () => {
			passGate('platform_editor_collapsible_headings_vc_fix');
			const { records, result } = renderAndCollectWrapperClassMutations();

			expect(screen.getAllByRole('button', { name: 'Collapse section' }).length).toBeGreaterThan(0);
			expect(records).toHaveLength(0);
			result.unmount();
		});

		it('changes heading wrapper classes after mount when the gate is off', () => {
			failGate('platform_editor_collapsible_headings_vc_fix');
			const { records, result } = renderAndCollectWrapperClassMutations();

			expect(records.length).toBeGreaterThan(0);
			result.unmount();
		});
	});
});
