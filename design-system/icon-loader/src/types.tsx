import type React from 'react';

import type { LabIconName as AtlaskitLabIconName } from '@atlaskit/icon-lab/core-icon-loaders';
import type { CoreIconName as AtlaskitCoreIconName } from '@atlaskit/icon/core-icon-loaders';
import type { IconSize as AtlaskitIconSize, NewCoreIconProps } from '@atlaskit/icon/types';

/**
 * Names of the `@atlaskit/icon/core` icons, including deprecated ones.
 */
export type CoreIconName = AtlaskitCoreIconName;

/**
 * Names of the `@atlaskit/icon-lab/core` icons, including deprecated ones.
 */
export type LabIconName = AtlaskitLabIconName;

/**
 * Which packages to resolve a name in: `core` for `@atlaskit/icon`, `lab` for
 * `@atlaskit/icon-lab`, or `both`. Icon Lab icons are experimental and can change or be removed
 * quickly, so use `core` where a name must keep resolving, such as in generated agent output.
 */
export type IconSet = 'core' | 'lab' | 'both';

/**
 * The icon names that resolve in the given icon set.
 */
export type IconName<Set extends IconSet = 'both'> = Set extends 'core'
	? CoreIconName
	: Set extends 'lab'
		? LabIconName
		: CoreIconName | LabIconName;

export type IconSize = AtlaskitIconSize;

export type IconProps = Pick<NewCoreIconProps, 'color' | 'label' | 'testId'> & {
	/**
	 * `medium` (default) is 16px. `small` is 12px.
	 */
	size?: IconSize;
};

export type LoadableIconError =
	| {
			reason: 'unsupported-name';
			name: string;
			set: IconSet;
			type: 'icon';
	  }
	| {
			reason: 'load-failed';
			name: string;
			set: IconSet;
			type: 'icon';
			cause: unknown;
	  };

type AsyncIconProps<Set extends IconSet> = {
	/**
	 * Canonical kebab-case icon name. Runtime strings are accepted; names that don't resolve in
	 * `set` render `fallback` and report `unsupported-name`.
	 */
	name: IconName<Set> | (string & {});
	/**
	 * Which packages to resolve the name in. Defaults to `both`.
	 */
	set?: Set;
	/**
	 * Content rendered while the requested icon module is loading.
	 */
	loadingFallback?: React.ReactNode;
	/**
	 * Content rendered when the name is unsupported or the module fails to load.
	 */
	fallback?: React.ReactNode;
	/**
	 * Called once when a request resolves to an unsupported name or fails to load.
	 */
	onError?: (error: LoadableIconError) => void;
};

export type LoadableIconProps<Set extends IconSet = 'both'> = IconProps & AsyncIconProps<Set>;

/**
 * Props for `LoadableCoreIcon`, which only resolves `@atlaskit/icon` names.
 */
export type LoadableCoreIconProps = Omit<LoadableIconProps<'core'>, 'set'>;

export type IconComponent = React.ComponentType<NewCoreIconProps>;
