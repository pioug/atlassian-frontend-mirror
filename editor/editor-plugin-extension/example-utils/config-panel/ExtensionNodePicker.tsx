/* eslint-disable @atlaskit/design-system/ensure-design-token-usage */

import type { ReactNode } from 'react';
import React, { useState } from 'react';

import Loadable from 'react-loadable';

import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import { ErrorBoundary } from '@atlaskit/editor-common/error-boundary';
import type {
	ExtensionManifest,
	ExtensionModule,
	ExtensionModuleActionObject,
	ExtensionModuleNode,
} from '@atlaskit/editor-common/extensions/extension-manifest';
import type { Parameters } from '@atlaskit/editor-common/extensions/extension-parameters';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import { resolveImport } from '@atlaskit/editor-common/extensions/manifest-helpers';
// eslint-disable-next-line import/no-extraneous-dependencies
import ButtonItem from '@atlaskit/menu/button-item';
import HeadingItem from '@atlaskit/menu/heading-item';
import MenuGroup from '@atlaskit/menu/menu-group';
import Section from '@atlaskit/menu/section';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { token } from '@atlaskit/tokens';

import { useStateFromPromise } from '../../src/ui/ConfigPanel/use-state-from-promise';

export type CallbackParams = {
	extension?: ExtensionManifest;
	item: ExtensionModule;
	node?: ExtensionModuleNode;
	nodeKey?: string;
	parameters?: Parameters;
};

type ExtensionIconLoader = NonNullable<ExtensionModule['icon']>;
type ExtensionIconComponents = {
	lazy: React.ComponentType<{ label: string }>;
	loadable: React.ComponentType<{ label: string }>;
};

const extensionIconComponents = new Map<ExtensionIconLoader, ExtensionIconComponents>();

const getExtensionIconComponents = (icon: ExtensionIconLoader): ExtensionIconComponents => {
	const cachedComponents = extensionIconComponents.get(icon);
	if (cachedComponents) {
		return cachedComponents;
	}

	const components = {
		lazy: React.lazy(() => resolveImport(icon()).then((Component) => ({ default: Component }))),
		loadable: Loadable<{ label: string }, never>({
			loader: icon,
			loading: () => null,
		}),
	};

	extensionIconComponents.set(icon, components);
	return components;
};

export default function ExtensionNodePicker({
	selectedExtension,
	selectedNode,
	extensionProvider,
	onSelect,
}: {
	extensionProvider: ExtensionProvider;
	onSelect: (nodeParams: CallbackParams) => void;
	selectedExtension?: string;
	selectedNode?: string;
}): React.JSX.Element {
	const [hasSelection, setHasSelection] = useState<boolean>(false);

	// AFP-2511 TODO: Fix automatic suppressions below
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const [extensions] = useStateFromPromise(extensionProvider.getExtensions, [extensionProvider]);

	return (
		<div
			style={{
				border: `${token('border.width')} solid #ccc`,
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				boxShadow: '0px 4px 8px rgba(9, 30, 66, 0.25), 0px 0px 1px rgba(9, 30, 66, 0.31)',
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				borderRadius: token('radius.small'),
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				maxWidth: 320,
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				maxHeight: '90vh',
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				overflow: 'auto',
			}}
		>
			<MenuGroup>
				<Section>
					<HeadingItem>Select an extension</HeadingItem>
					{(extensions || []).map((extension, extensionIndex) => {
						return (
							extension.modules &&
							extension.modules.quickInsert &&
							extension.modules.quickInsert
								.map((item, nodeIndex) => {
									if (typeof item.action === 'object' && item.action.type === 'node') {
										const action = item.action as ExtensionModuleActionObject;

										const nodes = (extension.modules && extension.modules.nodes) || {};

										const node = nodes[action.key];

										let isSelected = false;

										if (!selectedExtension && extensionIndex === 0 && nodeIndex === 0) {
											isSelected = true;
										} else if (selectedExtension === extension.key && selectedNode === item.key) {
											isSelected = true;
										}

										const doSelect = () =>
											onSelect({
												extension: extension,
												nodeKey: action.key,
												node,
												parameters: action.parameters || {},
												item,
											});

										if (isSelected && isSelected !== hasSelection) {
											doSelect();
											setHasSelection(isSelected);
										}

										const iconProp: { elemBefore?: ReactNode; iconBefore?: ReactNode } = {};

										if (item.icon) {
											const { lazy: ExtensionIconLazy, loadable: ExtensionIconLoadable } =
												getExtensionIconComponents(item.icon);

											if (isExperimentEnabled('platform_editor_loosely_lazy_migration')) {
												iconProp.iconBefore = (
													<ErrorBoundary component={ACTION_SUBJECT.EDITOR} fallbackComponent={null}>
														<React.Suspense fallback={null}>
															<ExtensionIconLazy label={action.key} />
														</React.Suspense>
													</ErrorBoundary>
												);
											} else {
												iconProp.elemBefore = <ExtensionIconLoadable label={action.key} />;
											}
										}

										return (
											<ButtonItem
												isSelected={isSelected}
												key={item.key}
												onClick={doSelect}
												description={item.description}
												// Ignored via go/ees005
												// eslint-disable-next-line react/jsx-props-no-spreading
												{...iconProp}
											>
												{item.title} ({extension.key})
											</ButtonItem>
										);
									}
								})
								.filter((a) => a)
						);
					})}
				</Section>
			</MenuGroup>
		</div>
	);
}
