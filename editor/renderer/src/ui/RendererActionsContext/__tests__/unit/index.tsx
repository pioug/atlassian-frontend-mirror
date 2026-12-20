import React from 'react';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import type { ExtensionHandlers } from '@atlaskit/editor-common/extensions/extension-handler';
import { render } from '@atlassian/testing-library/render';

import { initialDoc } from '../../../../__tests__/__fixtures__/initial-doc';
import RendererActions from '../../../../actions/index';
import { Renderer } from '../../../../entry-points/renderer-default';
import { RendererActionsContext, RendererContext } from '../../index';

describe('Registering renderer actions', () => {
	it('should capture and report a11y violations', async () => {
		const actions = new RendererActions();
		const extensionHandlers: ExtensionHandlers = {
			'fake.confluence': (ext) => {
				return (
					<RendererContext.Provider value={actions}>
						<Renderer
							adfStage="stage0"
							document={{ type: 'doc', version: 1, content: ext.content as any }}
							allowAnnotations={false}
						/>
					</RendererContext.Provider>
				);
			},
		};

		const { container } = render(
			<RendererContext.Provider value={actions}>
				<Renderer document={exampleDocumentWithExtension} extensionHandlers={extensionHandlers} />
			</RendererContext.Provider>,
		);

		await expect(container).toBeAccessible();
	});

	it('cannot register two Renderer instances under the same context', () => {
		// React reports the error thrown while rendering to the console before rethrowing it
		const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => {
			render(
				<RendererActionsContext>
					<>
						<Renderer document={initialDoc} />
						<Renderer document={initialDoc} />
					</>
				</RendererActionsContext>,
			);
		}).toThrow(
			`Renderer has already been registered! It's not allowed to re-register with another new Renderer instance.`,
		);

		consoleErrorSpy.mockRestore();
	});

	it('can register a single Renderer instance', () => {
		expect(() => {
			render(
				<RendererActionsContext>
					<Renderer document={initialDoc} />
				</RendererActionsContext>,
			);
		}).not.toThrow();
	});

	it('can render multiple Renderers without a wrapping context', () => {
		expect(() => {
			render(
				<>
					<Renderer document={initialDoc} />
					<Renderer document={initialDoc} />
				</>,
			);
		}).not.toThrow();
	});

	describe('nested renderers', () => {
		it('the nested renderers actions are registered with the root renderers doc', async () => {
			const actions = new RendererActions();

			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': (ext) => {
					return (
						<RendererContext.Provider value={actions}>
							<Renderer
								adfStage="stage0"
								document={{ type: 'doc', version: 1, content: ext.content as any }}
								allowAnnotations={false}
							/>
						</RendererContext.Provider>
					);
				},
			};

			const actionsRegisterRendererSpy = jest.spyOn(actions, '_privateRegisterRenderer');

			render(
				<RendererContext.Provider value={actions}>
					<Renderer document={exampleDocumentWithExtension} extensionHandlers={extensionHandlers} />
				</RendererContext.Provider>,
			);

			expect(actionsRegisterRendererSpy).toHaveBeenCalledTimes(2);
			// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
			expect(actionsRegisterRendererSpy.mock.calls[0][1].toJSON().content).toMatchObject(
				exampleDocumentWithExtension.content,
			);
			// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
			expect(actionsRegisterRendererSpy.mock.calls[1][1].toJSON().content).toMatchObject(
				exampleDocumentWithExtension.content,
			);
		});

		it('registers and unregisters nested providers with custom actions', () => {
			const rootActions = new RendererActions(true);
			const nestedActions = new RendererActions(true);
			const rootRegister = jest.spyOn(rootActions, '_privateRegisterRenderer');
			const nestedRegister = jest.spyOn(nestedActions, '_privateRegisterRenderer');
			const extensionHandlers: ExtensionHandlers = {
				'fake.confluence': (ext) => (
					<RendererActionsContext context={nestedActions}>
						<Renderer
							adfStage="stage0"
							document={{ type: 'doc', version: 1, content: ext.content as any }}
							allowAnnotations={false}
						/>
					</RendererActionsContext>
				),
			};

			const { unmount } = render(
				<RendererActionsContext context={rootActions}>
					<Renderer document={exampleDocumentWithExtension} extensionHandlers={extensionHandlers} />
				</RendererActionsContext>,
			);

			const expectedRegistration = [
				expect.any(Object),
				expect.any(Object),
				expect.any(Object),
				expect.anything(),
			];
			expect(rootRegister).toHaveBeenCalledWith(...expectedRegistration);
			expect(nestedRegister).toHaveBeenCalledWith(...expectedRegistration);

			unmount();
			expect(rootActions.doc).toBeUndefined();
			expect(nestedActions.doc).toBeUndefined();
		});
	});
});

const exampleDocumentWithExtension: DocNode = {
	version: 1,
	type: 'doc',
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'this is a paragraph' }] },
		{
			type: 'bodiedExtension',
			attrs: {
				extensionKey: 'bodied-eh',
				extensionType: 'fake.confluence',
				parameters: {},
			},
			content: [
				{
					type: 'paragraph',
					content: [{ type: 'text', text: 'this is an example bodied extension' }],
				},
			],
		},
	],
};
