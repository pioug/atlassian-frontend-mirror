import React, { useSyncExternalStore } from 'react';

import { Label } from '@atlaskit/form/label/default';
// eslint-disable-next-line no-restricted-imports -- dev-override is intentionally used here: the examples toggle turns the sidebar experiment on and off
import {
	UNSAFE_clearExperimentOverride,
	UNSAFE_overrideExperiment,
} from '@atlaskit/platform-feature-experiments/dev-override';
import { setBooleanFeatureFlagResolver } from '@atlaskit/platform-feature-flags/setBooleanFeatureFlagResolver';
import { Box } from '@atlaskit/primitives/compiled/box';
import Toggle from '@atlaskit/toggle/toggle';

const INSET_VIEWER_GATE = 'cc_comments_inset_media_viewer';
const SIDEBAR_EXPERIMENT = 'cc_comments_media_viewer_sidebar';
// Kept in local storage so the choice carries over to the other examples
const STORAGE_KEY = 'media-examples-use-inset-viewer';
// The window key @atlaskit/platform-feature-flags keeps its resolver under. It isn't exported.
const PFF_GLOBAL_KEY = '__PLATFORM_FEATURE_FLAGS__';
const TOGGLE_ID = 'media-inset-viewer-toggle';
const INSET_VIEWER_EXTENSIONS = { useInsetViewer: true };

// The examples site sets its resolver before any example loads. It answers every other gate.
const siteResolver: ((key: string) => boolean) | undefined =
	typeof window !== 'undefined' ? (window as any)[PFF_GLOBAL_KEY]?.booleanResolver : undefined;

const getStoredValue = (): boolean => {
	try {
		return window.localStorage.getItem(STORAGE_KEY) === 'true';
	} catch {
		return false;
	}
};

// Turns the inset viewer's gate and experiment on or off
const setInsetViewerFlags = (isOn: boolean) => {
	setBooleanFeatureFlagResolver((key) =>
		key === INSET_VIEWER_GATE ? isOn : (siteResolver?.(key) ?? false),
	);
	if (isOn) {
		UNSAFE_overrideExperiment(SIDEBAR_EXPERIMENT, { isEnabled: true });
	} else {
		UNSAFE_clearExperimentOverride(SIDEBAR_EXPERIMENT);
	}
};

// The toggle's value, shared by every component on the page that reads it
let isInsetViewer = getStoredValue();
const listeners = new Set<() => void>();

// Turned on as the example loads, before it renders
if (isInsetViewer) {
	setInsetViewerFlags(true);
}

const setIsInsetViewer = (value: boolean) => {
	isInsetViewer = value;
	setInsetViewerFlags(value);
	try {
		window.localStorage.setItem(STORAGE_KEY, String(value));
	} catch {}
	listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const getIsInsetViewer = () => isInsetViewer;

const useIsInsetViewer = (): boolean =>
	useSyncExternalStore(subscribe, getIsInsetViewer, getIsInsetViewer);

/** The "Use inset viewer" toggle */
export const InsetViewerToggle = (): React.JSX.Element => {
	const isChecked = useIsInsetViewer();
	return (
		<Box>
			<Label htmlFor={TOGGLE_ID}>Use inset viewer</Label>
			<Toggle
				id={TOGGLE_ID}
				isChecked={isChecked}
				onChange={(event) => setIsInsetViewer(event.target.checked)}
			/>
		</Box>
	);
};

/** The Media Viewer extensions to pass: `useInsetViewer` while the toggle is on */
export const useInsetViewerExtensions = (): typeof INSET_VIEWER_EXTENSIONS | undefined =>
	useIsInsetViewer() ? INSET_VIEWER_EXTENSIONS : undefined;

export type WithInsetViewerExtensionsProps = {
	insetViewerExtensions?: typeof INSET_VIEWER_EXTENSIONS;
};

/** Passes `useInsetViewerExtensions()` to a class component as `insetViewerExtensions` */
export const withInsetViewerExtensions = <Props extends object>(
	WrappedComponent: React.ComponentType<Props & WithInsetViewerExtensionsProps>,
): React.ComponentType<Props> => {
	const WithInsetViewerExtensions = (props: Props) => {
		const insetViewerExtensions = useInsetViewerExtensions();
		return <WrappedComponent {...props} insetViewerExtensions={insetViewerExtensions} />;
	};
	WithInsetViewerExtensions.displayName = `WithInsetViewerExtensions(${
		WrappedComponent.displayName || WrappedComponent.name || 'Component'
	})`;
	return WithInsetViewerExtensions;
};
