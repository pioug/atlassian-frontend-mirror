import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type ButtonItem from '@atlaskit/menu/button-item';

export type ItemIconWrapperProps = {
	children: ReactNode;
	moreElementsInQuickInsertViewEnabled?: boolean;
};

export type SelectionFrameWrapperProps = {
	children: ReactNode;
	isSelected: boolean;
	itemIsDisabled: boolean;
};

export type CustomItemWrapperProps = {
	'aria-label'?: string;
	'aria-posinset'?: number;
	'aria-selected'?: boolean;
	'aria-setsize'?: number;
	children?: ReactNode;
	isSelected: boolean;
	itemIsDisabled: boolean;
	role?: string;
	tabIndex?: number;
};

export type SelectableButtonItemProps = Pick<
	ComponentPropsWithoutRef<typeof ButtonItem>,
	'children' | 'iconBefore' | 'isDisabled' | 'isSelected' | 'onClick' | 'role' | 'testId'
> & {
	'aria-current'?: boolean | 'true' | 'false' | 'page' | 'step' | 'location' | 'date' | 'time';
	'aria-describedby'?: string;
	'aria-label'?: string;
	'aria-posinset'?: number;
	'aria-selected'?: boolean;
	'aria-setsize'?: number;
};

export type ItemContentWrapperProps = {
	description?: TypeAheadItem['description'];
	itemIsDisabled: boolean;
	keyshortcut?: TypeAheadItem['keyshortcut'];
	lozenge?: TypeAheadItem['lozenge'];
	moreElementsInQuickInsertViewEnabled?: boolean;
	title: ReactNode;
};
