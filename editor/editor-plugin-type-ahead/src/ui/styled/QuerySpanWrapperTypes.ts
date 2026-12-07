import type { KeyboardEventHandler, ReactNode } from 'react';

export type QuerySpanWrapperProps = {
	'aria-activedescendant'?: string;
	'aria-autocomplete'?: 'none' | 'inline' | 'list' | 'both';
	'aria-controls'?: string;
	'aria-expanded'?: boolean;
	'aria-haspopup'?: boolean | 'false' | 'true' | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';
	'aria-label'?: string;
	'aria-labelledby'?: string;
	children?: ReactNode;
	contentEditable?: boolean;
	'data-place-holder'?: string;
	'data-query-prefix'?: string;
	'data-testid'?: string;
	onKeyUp?: KeyboardEventHandler<HTMLSpanElement>;
	role?: string;
	suppressContentEditableWarning?: boolean;
};
