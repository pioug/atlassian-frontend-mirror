import React from 'react';

import { renderHook, waitFor } from '@testing-library/react';

import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import {
	getExtensionModuleNodePrivateProps,
	getNodeRenderer,
} from '@atlaskit/editor-common/extensions/extension-handlers';
import { useProvider } from '@atlaskit/editor-common/provider-factory/context';

import { useMultiBodiedExtensionContext } from '../../../../../react/nodes/multiBodiedExtension/context';
import { useRendererContext } from '../../../../../renderer-context';

jest.mock('memoize-one', () => jest.fn((fn) => fn));

jest.mock('@atlaskit/editor-common/extensions/extension-provider', () => ({
	...jest.requireActual('@atlaskit/editor-common/extensions/extension-provider'),
	ExtensionProvider: jest.fn(),
}));
jest.mock('@atlaskit/editor-common/extensions/extension-handlers', () => ({
	...jest.requireActual('@atlaskit/editor-common/extensions/extension-handlers'),
	getExtensionModuleNodePrivateProps: jest.fn(),
	getNodeRenderer: jest.fn(),
}));

jest.mock('@atlaskit/editor-common/provider-factory/context', () => ({
	...jest.requireActual('@atlaskit/editor-common/provider-factory/context'),
	useProvider: jest.fn(),
}));

jest.mock('../../../../../renderer-context', () => ({
	...jest.requireActual('../../../../../renderer-context'),
	useRendererContext: jest.fn(),
}));

describe('useMultiBodiedExtensionContext', () => {
	const extensionType = 'testType';
	const extensionKey = 'testKey';
	const node = {
		type: 'multiBodiedExtension' as const,
		extensionType,
		extensionKey,
	};
	const rendererContext = {
		adDoc: {
			type: 'doc',
			version: 1,
			content: [],
		},
	};

	beforeEach(() => {
		jest.clearAllMocks();
		(useRendererContext as jest.Mock).mockReturnValue({
			allowMultiBodiedExtensionHandlers: false,
			analytics: false,
		});
	});

	it('should return loading true if provider is not resolved yet', () => {
		(useProvider as jest.Mock).mockReturnValue(new Promise(() => {}));

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({ extensionType, extensionKey }),
		);

		expect(result.current.loading).toBe(true);
		expect(result.current.extensionContext).toBeNull();
	});

	it('should return loading true if private props are not resolved yet', async () => {
		(useProvider as jest.Mock).mockReturnValue(Promise.resolve({}));
		(getExtensionModuleNodePrivateProps as jest.Mock).mockReturnValue(new Promise(() => {}));

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({ extensionType, extensionKey }),
		);
		await waitFor(() => {
			expect(result.current.loading).toBe(true);
			expect(result.current.extensionContext).toBeNull();
		});
	});

	it('should return loading true if NodeRenderer is not resolved yet', async () => {
		(useProvider as jest.Mock).mockReturnValue(Promise.resolve({}));
		(getExtensionModuleNodePrivateProps as jest.Mock).mockResolvedValue(Promise.resolve({}));
		(getNodeRenderer as jest.Mock).mockReturnValue(null);

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({ extensionType, extensionKey }),
		);
		await waitFor(() => {
			expect(result.current.loading).toBe(true);
			expect(result.current.extensionContext).toBeNull();
		});
	});

	it('should return correct context when all dependencies are resolved', async () => {
		const provider = {};
		const mockPrivateProps = { __allowBodiedOverride: true };
		const mockNodeRenderer = jest.fn();
		(useProvider as jest.Mock).mockReturnValue(Promise.resolve(provider));
		(getExtensionModuleNodePrivateProps as jest.Mock).mockReturnValue(
			Promise.resolve(mockPrivateProps),
		);
		(getNodeRenderer as jest.Mock).mockReturnValue(mockNodeRenderer);

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({ extensionType, extensionKey }),
		);

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
			expect(result.current.extensionContext).toEqual({
				NodeRenderer: mockNodeRenderer,
				privateProps: mockPrivateProps,
			});
		});
		expect(getNodeRenderer).toHaveBeenCalledWith(
			provider,
			extensionType,
			extensionKey,
			ACTION_SUBJECT.RENDERER,
		);
	});

	it('should return extension handler renderer when allowMultiBodiedExtensionHandlers is true', () => {
		(useRendererContext as jest.Mock).mockReturnValue({
			allowMultiBodiedExtensionHandlers: true,
			analytics: false,
		});
		const extensionHandler = jest.fn(() =>
			React.createElement('div', null, 'Extension handler result'),
		);
		(useProvider as jest.Mock).mockReturnValue(new Promise(() => {}));

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({
				extensionHandlers: {
					[extensionType]: extensionHandler,
				},
				extensionType,
				extensionKey,
			}),
		);

		const NodeRenderer = result.current.extensionContext?.NodeRenderer;

		expect(result.current.loading).toBe(false);
		expect(result.current.extensionContext?.privateProps).toEqual({
			__allowBodiedOverride: true,
		});
		expect(NodeRenderer).toBeDefined();
		const HandlerRenderer = NodeRenderer as React.FunctionComponent<{
			doc: typeof rendererContext.adDoc;
			node: typeof node;
		}>;
		HandlerRenderer({ node, doc: rendererContext.adDoc });
		expect(extensionHandler).toHaveBeenCalledWith(node, rendererContext.adDoc, undefined);
		expect(getNodeRenderer).not.toHaveBeenCalled();
	});

	it('should use provider renderer when extension handler is available but allowMultiBodiedExtensionHandlers is false', async () => {
		(useRendererContext as jest.Mock).mockReturnValue({
			allowMultiBodiedExtensionHandlers: false,
			analytics: false,
		});
		const mockPrivateProps = { __allowBodiedOverride: false };
		const mockNodeRenderer = jest.fn();
		const extensionHandler = jest.fn(() =>
			React.createElement('div', null, 'Extension handler result'),
		);
		(useProvider as jest.Mock).mockReturnValue(Promise.resolve({}));
		(getExtensionModuleNodePrivateProps as jest.Mock).mockReturnValue(
			Promise.resolve(mockPrivateProps),
		);
		(getNodeRenderer as jest.Mock).mockReturnValue(mockNodeRenderer);

		const { result } = renderHook(() =>
			useMultiBodiedExtensionContext({
				extensionHandlers: {
					[extensionType]: extensionHandler,
				},
				extensionType,
				extensionKey,
			}),
		);

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
			expect(result.current.extensionContext).toEqual({
				NodeRenderer: mockNodeRenderer,
				privateProps: mockPrivateProps,
			});
			expect(extensionHandler).not.toHaveBeenCalled();
		});
	});

	it('should refresh context when allowMultiBodiedExtensionHandlers prop changes', async () => {
		const extensionHandler = jest.fn(() =>
			React.createElement('div', null, 'Extension handler result'),
		);
		const mockPrivateProps = { __allowBodiedOverride: false };
		const mockNodeRenderer = jest.fn();
		(useProvider as jest.Mock).mockReturnValue(Promise.resolve({}));
		(getExtensionModuleNodePrivateProps as jest.Mock).mockReturnValue(
			Promise.resolve(mockPrivateProps),
		);
		(getNodeRenderer as jest.Mock).mockReturnValue(mockNodeRenderer);

		const { result, rerender } = renderHook(
			() => {
				return useMultiBodiedExtensionContext({
					extensionHandlers: {
						[extensionType]: extensionHandler,
					},
					extensionType,
					extensionKey,
				});
			},
			{
				initialProps: undefined,
			},
		);

		// Initially allowMultiBodiedExtensionHandlers is false, should use provider
		await waitFor(() => {
			expect(result.current.extensionContext?.NodeRenderer).toBe(mockNodeRenderer);
		});

		// Update context to enable allowMultiBodiedExtensionHandlers
		(useRendererContext as jest.Mock).mockReturnValue({
			allowMultiBodiedExtensionHandlers: true,
			analytics: false,
		});

		rerender();

		// Should now use extension handler
		await waitFor(() => {
			expect(result.current.extensionContext?.NodeRenderer).not.toBe(mockNodeRenderer);
			expect(result.current.extensionContext?.privateProps).toEqual({
				__allowBodiedOverride: true,
			});
		});
	});
});
