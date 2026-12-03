import React from 'react';

import { SuppressToolbarSectionSeparatorContext } from '@atlaskit/editor-toolbar/toolbar-dropdown-item-section';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { RegisterBlockMenuComponent } from '../../blockMenuPluginType';
import { BlockMenuComponent } from './BlockMenuComponent';
import type { BlockMenuRenderingContext } from './types';
import { willComponentRender } from './utils';

type BlockMenuComponentsProps = BlockMenuRenderingContext & {
	registeredComponents?: RegisterBlockMenuComponent[];
};

/**
 * Renders the given registered components
 * Returns null if no components are rendered
 */
export const BlockMenuComponents = ({
	registeredComponents,
	childrenMap,
	fallbacks,
}: BlockMenuComponentsProps): React.JSX.Element | null => {
	if (!registeredComponents?.length) {
		return null;
	}

	const suppressLeadingSeparator = fg('platform-dst-new-menu');
	const visibleComponents: React.JSX.Element[] = [];
	for (const registeredComponent of registeredComponents) {
		if (!willComponentRender(registeredComponent, childrenMap)) {
			continue;
		}

		const component = (
			<BlockMenuComponent
				key={registeredComponent.key}
				registeredComponent={registeredComponent}
				childrenMap={childrenMap}
				fallbacks={fallbacks}
			/>
		);
		visibleComponents.push(
			suppressLeadingSeparator ? (
				<SuppressToolbarSectionSeparatorContext.Provider
					key={registeredComponent.key}
					value={
						registeredComponent.type === 'block-menu-section' && visibleComponents.length === 0
					}
				>
					{component}
				</SuppressToolbarSectionSeparatorContext.Provider>
			) : (
				component
			),
		);
	}

	return <>{visibleComponents}</>;
};
