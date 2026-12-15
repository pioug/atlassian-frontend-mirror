import React from 'react';

import { act, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import Loadable from 'react-loadable';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import combineExtensionProviders from '@atlaskit/editor-common/extensions/combine-extension-providers';
import type { ExtensionHandlers } from '@atlaskit/editor-common/extensions/extension-handler';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { createFakeExtensionProvider } from '@atlaskit/editor-test-helpers/extensions';

import { Renderer } from '../../../../entry-points/renderer-default';
import { ReactSerializer } from '../../../../entry-points/serializer-default';
import BodiedExtension from '../../../../react/nodes/bodiedExtension';
import type { RendererContext } from '../../../../react/types';
import { adfNestedTableData } from '../../../__fixtures__/nested-tables';

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('Renderer - React/Nodes/BodiedExtension', () => {
	const providerFactory = ProviderFactory.create({});
	const extensionHandlers: ExtensionHandlers = {
		'com.atlassian.fabric': (param: any) => {
			switch (param.extensionKey) {
				case 'react':
					return <p>This is a react element</p>;
				case 'adf':
					return [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'This is a ADF node',
								},
							],
						},
					];
				case 'originalContent':
					return param.content;
				case 'error':
					throw new Error('Tong is cursing you...');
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
				{
					type: 'extension',
					attrs: {
						extensionType: 'com.atlassian.stride',
						extensionKey: 'default',
					},
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'This is the default content of the extension',
								},
							],
						},
					],
				},
			],
		},
		schema: getSchemaBasedOnStage('stage0'),
	};

	const serializer = new ReactSerializer({});

	it('should be able to fall back to default content', () => {
		const { container } = render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.fabric"
				extensionKey="default"
				localId="c145e554-f571-4208-a0f1-2170e1987722"
				startPos={1}
			>
				<p>This is the default content of the extension</p>
			</BodiedExtension>,
		);

		expect(container.querySelector('div')?.textContent).toEqual(
			'This is the default content of the extension',
		);
	});

	it.each([
		['fallback', 'default', false],
		['app result', 'react', false],
		['suppressed initial fallback', 'default', true],
	])(
		'notifies the host ref for %s content and detaches on unmount',
		(_name, extensionKey, suppressInitialFallback) => {
			const extensionRef = jest.fn();
			const macro = (
				<BodiedExtension
					providers={providerFactory}
					serializer={serializer}
					extensionHandlers={extensionHandlers}
					rendererContext={rendererContext}
					extensionType="com.atlassian.fabric"
					extensionKey={extensionKey}
					localId="c145e554-f571-4208-a0f1-2170e1987722"
					startPos={1}
					suppressInitialFallback={suppressInitialFallback}
					extensionRef={extensionRef}
				>
					<p>This is the default content of the extension</p>
				</BodiedExtension>
			);
			const view = render(macro);
			const element = screen.getByTestId('extension--wrapper');
			expect(extensionRef).toHaveBeenLastCalledWith(element);
			extensionRef.mockClear();
			view.rerender(macro);
			expect(extensionRef).not.toHaveBeenCalled();
			view.unmount();
			expect(extensionRef).toHaveBeenLastCalledWith(null);
		},
	);

	it('keeps the host ref on the same wrapper through temporary minimum-height removal', () => {
		const extensionRef = jest.fn();
		let remove = () => {};
		const scheduleExtensionHeightRemoval = jest.fn((_node, nextRemove) => {
			remove = nextRemove;
			return undefined;
		});
		render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.fabric"
				extensionKey="default"
				extensionNode={getSchemaBasedOnStage('stage0').nodeFromJSON({
					type: 'bodiedExtension',
					attrs: { extensionType: 'com.atlassian.fabric', extensionKey: 'default' },
					content: [{ type: 'paragraph' }],
				})}
				localId="c145e554-f571-4208-a0f1-2170e1987722"
				startPos={1}
				nodePresetMinHeight="300"
				scheduleExtensionHeightRemoval={scheduleExtensionHeightRemoval}
				extensionRef={extensionRef}
			>
				<p>This is the default content of the extension</p>
			</BodiedExtension>,
		);
		const element = screen.getByTestId('extension--wrapper');
		expect(element.style.minHeight).toBe('300px');
		expect(extensionRef).toHaveBeenLastCalledWith(element);
		extensionRef.mockClear();
		act(() => remove());
		expect(screen.getByTestId('extension--wrapper')).toBe(element);
		expect(element.style.minHeight).toBe('');
		expect(extensionRef).not.toHaveBeenCalled();
	});

	it('should be able to render React.Element from extensionHandler', () => {
		const { container } = render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.fabric"
				extensionKey="react"
				localId="c145e554-f571-4208-a0f1-2170e1987722"
				startPos={1}
			/>,
		);

		expect(container.querySelector('div')?.textContent).toEqual('This is a react element');
	});

	it('should render the default content if extensionHandler throws an exception', () => {
		const { container } = render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.fabric"
				extensionKey="error"
				localId="c145e554-f571-4208-a0f1-2170e1987722"
				startPos={1}
			>
				<p>This is the default content of the extension</p>
			</BodiedExtension>,
		);

		expect(container.querySelector('div')?.textContent).toEqual(
			'This is the default content of the extension',
		);
	});

	it('extension handler should receive type = bodiedExtension', () => {
		const extensionHandler = jest.fn();
		const extensionHandlers: ExtensionHandlers = {
			'com.atlassian.fabric': extensionHandler,
		};

		const fragmentLocalId = 'fragment-local-id';
		const fragmentMark = rendererContext.schema!.marks.fragment.create({
			localId: fragmentLocalId,
		});

		render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.fabric"
				extensionKey="react"
				localId="c145e554-f571-4208-a0f1-2170e1987722"
				marks={[fragmentMark]}
				startPos={1}
			/>,
		);

		expect(extensionHandler.mock.calls[0][0]).toEqual({
			type: 'bodiedExtension',
			extensionType: 'com.atlassian.fabric',
			extensionKey: 'react',
			parameters: undefined,
			content: undefined,
			localId: 'c145e554-f571-4208-a0f1-2170e1987722',
			fragmentLocalId,
		});
	});

	it('reserves the Aura body until the bridge is ready', () => {
		const handlers: ExtensionHandlers = {
			'com.atlassian.ecosystem': () => <button>Filter table</button>,
		};
		render(
			<BodiedExtension
				providers={providerFactory}
				serializer={serializer}
				extensionHandlers={handlers}
				rendererContext={rendererContext}
				extensionType="com.atlassian.ecosystem"
				extensionKey="7be6519f-6039-4662-a5a4-2e38f785dc0a/f9fff7f6-4e74-44eb-9de4-f0be57852570/static/table-filter"
				localId="table"
				startPos={1}
			>
				<p>Native table body</p>
			</BodiedExtension>,
		);
		expect(screen.getByRole('button', { name: 'Filter table' })).toBeInTheDocument();
		expect(screen.getByText('Native table body').parentElement).toHaveAttribute(
			'aria-hidden',
			'true',
		);
	});

	it.each([
		'unknown-app/production/static/table-filter',
		'7be6519f-6039-4662-a5a4-2e38f785dc0a/f9fff7f6-4e74-44eb-9de4-f0be57852570/static/other-macro',
	])(
		'does not reserve the body for an extension outside the static allowlist (%s)',
		(extensionKey) => {
			render(
				<BodiedExtension
					providers={providerFactory}
					serializer={serializer}
					extensionHandlers={{ 'com.atlassian.ecosystem': () => <button>Other app</button> }}
					rendererContext={rendererContext}
					extensionType="com.atlassian.ecosystem"
					extensionKey={extensionKey}
					localId="other"
					startPos={1}
				>
					<p>Native body</p>
				</BodiedExtension>,
			);
			expect(screen.getByRole('button', { name: 'Other app' })).toBeInTheDocument();
			expect(screen.queryByText('Native body')).not.toBeInTheDocument();
		},
	);

	describe('extension providers', () => {
		const ExtensionHandlerFromProvider = ({ node }: any) => (
			<div>Extension provider: {node.content}</div>
		);

		const confluenceMacrosExtensionProvider = createFakeExtensionProvider(
			'fake.confluence',
			'expand',
			ExtensionHandlerFromProvider,
		);

		const providers = ProviderFactory.create({
			extensionProvider: Promise.resolve(
				combineExtensionProviders([confluenceMacrosExtensionProvider]),
			),
		});

		it('should be able to render extensions with the extension provider', async () => {
			const { container } = render(
				<IntlProvider locale="en">
					<BodiedExtension
						providers={providers}
						serializer={serializer}
						extensionHandlers={extensionHandlers}
						rendererContext={rendererContext}
						extensionType="fake.confluence"
						extensionKey="expand"
						getContent={() => 'body'}
						localId="c145e554-f571-4208-a0f1-2170e1987722"
						startPos={1}
					/>
				</IntlProvider>,
			);

			await act(async () => {
				await Loadable.preloadAll();
			});

			expect(container.textContent).toEqual('Extension provider: body');
		});

		it('should prioritize extension handlers (sync) over extension provider', async () => {
			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': (node: any) => <div>Extension handler: {node.content}</div>,
			};

			const { container } = render(
				<IntlProvider locale="en">
					<BodiedExtension
						providers={providers}
						serializer={serializer}
						extensionHandlers={extensionHandlers}
						rendererContext={rendererContext}
						extensionType="fake.confluence"
						extensionKey="expand"
						getContent={() => 'body'}
						localId="c145e554-f571-4208-a0f1-2170e1987722"
						startPos={1}
					/>
				</IntlProvider>,
			);

			expect(container.textContent).toEqual('Extension handler: body');
		});

		it('should fallback to extension provider if not handled by the extension handler', async () => {
			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': () => null,
			};

			const { container } = render(
				<IntlProvider locale="en">
					<BodiedExtension
						providers={providers}
						serializer={serializer}
						extensionHandlers={extensionHandlers}
						rendererContext={rendererContext}
						extensionType="fake.confluence"
						extensionKey="expand"
						getContent={() => 'body'}
						localId="c145e554-f571-4208-a0f1-2170e1987722"
						startPos={1}
					/>
				</IntlProvider>,
			);

			await act(async () => {
				await Loadable.preloadAll();
			});

			expect(container.textContent).toEqual('Extension provider: body');
		});
	});

	describe('Commenting features', () => {
		it('should render bodied extensions with incremented start positions when inside a document', async () => {
			const providerFactory = ProviderFactory.create({});

			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': (ext) => {
					return (
						<Renderer
							adfStage="stage0"
							document={{ type: 'doc', version: 1, content: ext.content as any }}
							allowAnnotations={false}
						/>
					);
				},
			};

			const startPos = 10;

			const { container } = render(
				<BodiedExtension
					providers={providerFactory}
					serializer={serializer}
					extensionHandlers={extensionHandlers}
					rendererContext={rendererContext}
					extensionType="fake.confluence"
					extensionKey="expand"
					getContent={() => [
						{
							type: 'paragraph',
							content: [{ type: 'text', text: 'This is a ADF node' }],
						},
					]}
					localId="c145e554-f571-4208-a0f1-2170e1987722"
					startPos={startPos}
				/>,
			);

			// The paragraph inside the extension should have a data-renderer-start-pos attribute with the incremented value
			expect(
				container.querySelector(`[data-renderer-start-pos="${startPos + 1}"]`),
			).toBeInTheDocument();
		});
	});

	describe('bodiedExtension nested renderer validation', () => {
		const testRendererContext = { ...rendererContext, adDoc: adfNestedTableData };

		it('should allow nested tables in nested renderers', () => {
			const providerFactory = ProviderFactory.create({});
			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': (ext) => {
					return (
						<Renderer
							adfStage="stage0"
							document={{ type: 'doc', version: 1, content: ext.content as any }}
							allowAnnotations={false}
						/>
					);
				},
			};
			render(
				<IntlProvider locale="en">
					<BodiedExtension
						providers={providerFactory}
						serializer={serializer}
						extensionHandlers={extensionHandlers}
						rendererContext={testRendererContext}
						extensionType="fake.confluence"
						extensionKey="expand"
						getContent={() => adfNestedTableData.content}
						localId="c145e554-f571-4208-a0f1-2170e1987722"
						startPos={1}
					/>
				</IntlProvider>,
			);
			expect(screen.getAllByRole('table')).toHaveLength(2);
		});
	});
});
