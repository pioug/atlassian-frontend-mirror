/* eslint-disable @atlaskit/editor/no-as-casting */

import React from 'react';

import { render, screen } from '@testing-library/react';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import type { ExtensionHandlers } from '@atlaskit/editor-common/extensions/extension-handler';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { setupEditorExperiments } from '@atlaskit/tmp-editor-statsig/setup';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { RendererCssClassName } from '../../../../consts';
import { ReactSerializer } from '../../../../entry-points/serializer-default';
import BodiedExtension from '../../../../react/nodes/bodiedExtension';
import Extension from '../../../../react/nodes/extension';
import type { RendererContext } from '../../../../react/types';

describe('Renderer - React/Nodes/Extension Inlined', () => {
	const providerFactory = ProviderFactory.create({});
	const extensionHandlers: ExtensionHandlers = {
		'com.atlassian.fabric': (param: any) => {
			switch (param.extensionKey) {
				case 'react':
					return <p>This is a react element</p>;
				default:
					return null;
			}
		},
	};

	const rendererContext: RendererContext = {
		adDoc: {
			version: 1,
			type: 'doc',
			content: [
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'Check out this extension',
						},
					],
				},
			],
		},
		schema: getSchemaBasedOnStage('stage0'),
	};

	const serializer = new ReactSerializer({});

	describe('inline-bodied macro render analytics', () => {
		const gate = 'platform_inline_bodied_macro_usage_metrics';
		const fireAnalyticsEvent = jest.fn();
		const macro = (overrides: Partial<React.ComponentProps<typeof BodiedExtension>> = {}) => (
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				rendererContext={rendererContext}
				extensionType="com.atlassian.ecosystem"
				extensionKey="app/env/static/macro"
				parameters={{ layout: 'inline-bodied', guestParams: { secret: 'private config' } }}
				startPos={1}
				getContent={() => [
					{ type: 'paragraph', content: [{ type: 'text', text: 'private body' }] },
				]}
				shouldDisplayExtensionAsInline={() => true}
				fireAnalyticsEvent={fireAnalyticsEvent}
				{...overrides}
			>
				<span>Macro</span>
			</BodiedExtension>
		);
		const usageEvents = () =>
			fireAnalyticsEvent.mock.calls
				.map(([event]) => event)
				.filter((event) => event.attributes?.metric === 'inlineBodiedPresentation');

		beforeEach(() => fireAnalyticsEvent.mockClear());

		it('reports Custom UI usage through existing renderer analytics without body or config', () => {
			passGate(gate);
			render(macro());
			expect(usageEvents()).toEqual([
				{
					action: 'rendered',
					actionSubject: 'extension',
					actionSubjectId: 'bodiedExtension',
					eventType: 'operational',
					attributes: {
						metric: 'inlineBodiedPresentation',
						declaredLayout: 'inline-bodied',
						renderType: 'CustomUI',
						presentation: 'inline',
						extensionKey: 'app/env/static/macro',
						extensionType: 'com.atlassian.ecosystem',
					},
				},
			]);
		});

		it.each([
			{
				name: 'nested placement',
				path: [{ type: { name: 'layoutColumn' } } as unknown as PMNode],
				inline: true,
			},
			{ name: 'unsafe body', path: [], inline: false },
		])('counts block presentation caused by $name', ({ path, inline }) => {
			passGate(gate);
			render(macro({ path, shouldDisplayExtensionAsInline: () => inline }));
			expect(usageEvents()).toHaveLength(1);
			expect(usageEvents()[0].attributes.presentation).toBe('block');
		});

		it.each([
			{ guestParams: { atlassianForgeInlineBodied: 'true', atlassianMacroOutputType: 'INLINE' } },
			{ layout: 'inline-bodied', render: 'native' },
		])('identifies UI Kit from saved parameters: %j', (parameters) => {
			passGate(gate);
			render(macro({ parameters }));
			expect(usageEvents()).toHaveLength(1);
			expect(usageEvents()[0].attributes.renderType).toBe('UIKit');
		});

		it.each([
			{ parameters: { layout: 'bodied' } },
			{ parameters: { guestParams: { atlassianMacroOutputType: 'INLINE' } } },
			{ extensionType: 'com.atlassian.confluence.macro.core' },
		])(
			'does not classify ordinary or legacy macros as Forge inline-bodied declarations: %j',
			(overrides) => {
				passGate(gate);
				render(macro(overrides));
				expect(usageEvents()).toHaveLength(0);
			},
		);

		it('preserves the existing inline event when the new gate is off', () => {
			failGate(gate);
			render(macro());
			expect(usageEvents()).toHaveLength(0);
			expect(fireAnalyticsEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'extensionAsInline',
					attributes: {
						extensionKey: 'app/env/static/macro',
						extensionType: 'com.atlassian.ecosystem',
					},
				}),
			);
		});

		it('suppresses Strict Mode effects and rerenders, including a changed analytics callback', () => {
			passGate(gate);
			const { rerender } = render(<React.StrictMode>{macro()}</React.StrictMode>);
			rerender(
				<React.StrictMode>
					{macro({ fireAnalyticsEvent: (event) => fireAnalyticsEvent(event) })}
				</React.StrictMode>,
			);
			expect(usageEvents()).toHaveLength(1);
		});

		it('counts a remounted macro as a new render occurrence', () => {
			passGate(gate);
			const first = render(macro());
			first.unmount();
			render(macro());
			expect(usageEvents()).toHaveLength(2);
		});
	});

	describe('Custom UI inline-bodied wrappers', () => {
		const renderCustomUI = (nested: boolean, inline: boolean) =>
			render(
				<BodiedExtension
					providers={providerFactory}
					serializer={serializer}
					rendererContext={rendererContext}
					extensionType="com.atlassian.ecosystem"
					extensionKey="custom-ui"
					parameters={{ layout: 'inline-bodied', guestParams: { label: 'Inline' } }}
					startPos={1}
					path={nested ? [{ type: { name: 'layoutColumn' } } as unknown as PMNode] : []}
					getContent={() => [{ type: 'paragraph', content: [{ type: 'text', text: 'Inline' }] }]}
					shouldDisplayExtensionAsInline={() => inline}
				>
					<span>Custom UI iframe</span>
				</BodiedExtension>,
			);

		it('joins top-level text without UI Kit styling', async () => {
			const { container } = renderCustomUI(false, true);
			const wrapper = screen.getByTestId('extension--wrapper');
			expect(wrapper).toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper).toHaveAttribute('data-migrated-inline', 'true');
			expect(wrapper).not.toHaveAttribute('data-forge-inline');
			await expect(container).toBeAccessible();
		});

		it('keeps nested Custom UI macros as blocks', () => {
			renderCustomUI(true, true);
			const wrapper = screen.getByTestId('extension--wrapper');
			expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper).not.toHaveAttribute('data-forge-inline');
			expect(wrapper).not.toHaveAttribute('data-migrated-inline');
		});

		it('keeps Custom UI macros as blocks when the inline predicate returns false', () => {
			renderCustomUI(false, false);
			const wrapper = screen.getByTestId('extension--wrapper');
			expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper).not.toHaveAttribute('data-forge-inline');
			expect(wrapper).not.toHaveAttribute('data-migrated-inline');
		});
	});

	describe('Extension - inline styling and width/minHeight behavior', () => {
		// Note: Extension does not support inline rendering - shouldDisplayExtensionAsInline is always
		// passed as undefined to renderExtension, so inline functionality is disabled for Extension.
		const baseProps = {
			providers: providerFactory,
			extensionHandlers,
			rendererContext,
			extensionType: 'com.atlassian.fabric',
			extensionKey: 'default',
			text: 'Inline extension content',
			localId: 'c145e554-f571-4208-a0f1-2170e1987722',
			layout: 'default' as const,
			nodeHeight: '200',
			isTopLevel: true,
		};

		beforeEach(() => {
			// Test-mode defaults: boolean editor experiments are enabled.
			setupEditorExperiments('test', {});
			// platform-feature-experiments' isExperimentEnabled does not default to true in tests.
			mockExpEnabled('platform_editor_remove_important_in_render_ext');
		});

		it('should never apply inline class (Extension does not support inline rendering)', () => {
			const { getByTestId } = render(
				<Extension {...baseProps} shouldDisplayExtensionAsInline={() => true} />,
			);

			const wrapper = getByTestId('extension--wrapper') as HTMLElement;
			expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper.style.width).toBe('100%');
			expect(wrapper.style.minHeight).toBe('200px');
		});
	});

	describe('BodiedExtension - inline styling and width/minHeight behavior', () => {
		const baseProps = {
			providers: providerFactory,
			serializer,
			extensionHandlers,
			rendererContext,
			extensionType: 'com.atlassian.fabric',
			extensionKey: 'default',
			localId: 'c145e554-f571-4208-a0f1-2170e1987722',
			startPos: 1,
			layout: 'default' as const,
			// BodiedExtension uses extensionViewportSizes (not nodeHeight) to determine minHeight
			parameters: { extensionId: 'test-extension-id' },
			extensionViewportSizes: [{ extensionId: 'test-extension-id', viewportSize: 'small' }],
		};

		beforeEach(() => {
			// Test-mode defaults: boolean editor experiments are enabled.
			setupEditorExperiments('test', {});
			// platform-feature-experiments' isExperimentEnabled does not default to true in tests.
			mockExpEnabled('platform_editor_remove_important_in_render_ext');
			// Forge viewport heights already include `px`, so the unit must not be appended twice.
			mockExpEnabled('confluence_forge_named_viewport_reservation');
		});

		it('with callback returning true - applies inline class and clears styles', () => {
			const { getByTestId } = render(
				<BodiedExtension
					{...baseProps}
					layout="wide"
					rendererAppearance="full-width"
					shouldDisplayExtensionAsInline={() => true}
				>
					<p>Inline extension content</p>
				</BodiedExtension>,
			);

			const wrapper = getByTestId('extension--wrapper');
			expect(wrapper).toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_CENTER_ALIGN);
			expect(wrapper.parentElement).not.toHaveClass(RendererCssClassName.FLEX_CENTER_WRAPPER);
			expect(wrapper.style.width).toBe('');
			expect(wrapper.style.minHeight).toBe('');
		});

		it('without callback - does not apply inline class and sets styles', () => {
			const { getByTestId } = render(
				<BodiedExtension {...baseProps}>
					<p>Inline extension content</p>
				</BodiedExtension>,
			);

			const wrapper = getByTestId('extension--wrapper') as HTMLElement;
			expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
			expect(wrapper.style.width).toBe('100%');
			expect(wrapper.style.minHeight).toBe('112px');
		});
	});

	describe('BodiedExtension - native Forge inline-bodied macros', () => {
		const FORGE_EXTENSION_TYPE = 'com.atlassian.ecosystem';

		const baseProps = {
			providers: providerFactory,
			serializer,
			extensionHandlers,
			rendererContext,
			extensionType: FORGE_EXTENSION_TYPE,
			extensionKey: 'cc-eco-forge-bodied-outputtype',
			localId: 'c145e554-f571-4208-a0f1-2170e1987722',
			startPos: 1,
			layout: 'default' as const,
			parameters: {
				guestParams: { atlassianMacroOutputType: 'INLINE', atlassianForgeInlineBodied: 'true' },
			},
			getContent: () => [{ type: 'paragraph', content: [{ type: 'text', text: 'all resources' }] }],
		};

		// `isTopLevel` is derived from `path.length < 1`, so a non-empty path stands in for a
		// macro nested inside a container such as a layout column.
		const nestedPath = [{ type: { name: 'layoutColumn' } } as unknown as PMNode];

		beforeEach(() => {
			// Test-mode defaults: boolean editor experiments are enabled.
			setupEditorExperiments('test', {});
			// platform-feature-experiments' isExperimentEnabled does not default to true in tests.
			mockExpEnabled('platform_editor_remove_important_in_render_ext');
		});

		describe('inline-bodied presentation', () => {
			it('marks a top-level native Forge bodied macro with data-forge-inline', () => {
				const { getByTestId } = render(
					<BodiedExtension {...baseProps} shouldDisplayExtensionAsInline={() => true}>
						<p>Inline extension content</p>
					</BodiedExtension>,
				);

				const wrapper = getByTestId('extension--wrapper');
				expect(wrapper).toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
				expect(wrapper).toHaveAttribute('data-forge-inline', 'true');
				expect(wrapper).not.toHaveAttribute('data-migrated-inline');
			});

			it('marks a non-Forge inline-bodied extension as migrated, not native', () => {
				const { getByTestId } = render(
					<BodiedExtension
						{...baseProps}
						extensionType="com.atlassian.confluence.macro.core"
						parameters={{ guestParams: { atlassianMacroOutputType: 'INLINE' } }}
						shouldDisplayExtensionAsInline={() => true}
					>
						<p>Inline extension content</p>
					</BodiedExtension>,
				);

				const wrapper = getByTestId('extension--wrapper');
				expect(wrapper).toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
				expect(wrapper).not.toHaveAttribute('data-forge-inline');
				expect(wrapper).toHaveAttribute('data-migrated-inline', 'true');
			});

			// The population this scoping exists to protect: migrated Connect content
			// carries the output-type marker but never the Forge marker. It receives only
			// the migrated line-flow fix, not the native nested-renderer styling.
			it('marks a macro carrying only the output-type marker as migrated', () => {
				const { getByTestId } = render(
					<BodiedExtension
						{...baseProps}
						parameters={{ guestParams: { atlassianMacroOutputType: 'INLINE' } }}
						shouldDisplayExtensionAsInline={() => true}
					>
						<p>Inline extension content</p>
					</BodiedExtension>,
				);

				const wrapper = getByTestId('extension--wrapper');
				expect(wrapper).toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
				expect(wrapper).not.toHaveAttribute('data-forge-inline');
				expect(wrapper).toHaveAttribute('data-migrated-inline', 'true');
			});

			// A bodyless extension does not receive inline-bodied styling.
			it('does not mark a bodyless Forge extension', () => {
				const { getContent, ...propsWithoutContent } = baseProps;
				const { getByTestId } = render(
					<BodiedExtension {...propsWithoutContent} shouldDisplayExtensionAsInline={() => true}>
						<p>Inline extension content</p>
					</BodiedExtension>,
				);

				const wrapper = getByTestId('extension--wrapper');
				expect(wrapper).not.toHaveAttribute('data-forge-inline');
			});

			it('leaves a nested Forge bodied macro as a block, because sibling marking is top-level only', () => {
				const { getByTestId } = render(
					<BodiedExtension
						{...baseProps}
						path={nestedPath}
						shouldDisplayExtensionAsInline={() => true}
					>
						<p>Inline extension content</p>
					</BodiedExtension>,
				);

				const wrapper = getByTestId('extension--wrapper');
				expect(wrapper).not.toHaveClass(RendererCssClassName.EXTENSION_AS_INLINE);
				expect(wrapper).not.toHaveAttribute('data-forge-inline');
			});
		});
	});
});
