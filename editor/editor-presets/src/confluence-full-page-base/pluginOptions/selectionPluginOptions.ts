import type { SelectionPluginOptions } from '@atlaskit/editor-plugin-selection/types';

interface Props {
	options: {
		__livePage: boolean | undefined;
	};
}

export function selectionPluginOptions({ options }: Props): SelectionPluginOptions {
	return {
		useLongPressSelection: false,
		nativeTabs: true,
		__livePage: options.__livePage,
	};
}
