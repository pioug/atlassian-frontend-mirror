/* eslint-disable @atlaskit/editor/no-re-export */

import type { JSX } from 'react';
import React from 'react';

import CoreEditor from '@atlaskit/editor-core/editor';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import StandaloneEditor from '../legacy/editor';
import type { InitialPluginConfiguration } from '../legacy/preset-universal';
import type { EditorProps } from '../legacy/types/editor-props';

export type {
	Command,
	CommandDispatch,
	DomAtPos,
	EditorAppearanceComponentProps,
	EditorConfig,
	EditorInstance,
	EditorProps,
	ExtensionConfig,
	ExtensionProvidersProp,
	MessageDescriptor,
	PMPluginCreateConfig,
} from '@atlaskit/editor-core/editor';

interface EditorPropsWithInitialPluginConfiguration extends EditorProps {
	initialPluginConfiguration?: InitialPluginConfiguration;
}

// eslint-disable-next-line @repo/internal/deprecations/deprecation-ticket-required -- Ignored via go/ED-25883
/**
 * @deprecated - Please use the `ComposableEditor` component instead.
 * We strongly encourage the use of custom presets, however your easiest migration path is to use the `useUniversalPreset` hook.
 * The `ComposableEditor` component is a more flexible and customizable alternative to the `Editor` component.
 * It allows you to create an editor with a custom set of plugins and configurations.
 * For more information, see the documentation for the `ComposableEditor` component here: https://atlaskit.atlassian.com/packages/editor/editor-core
 */
// The `platform_editor_standalone_use_copy` gate chooses between the copy in this package and the
// original in `@atlaskit/editor-core`; both are identical.
// eslint-disable-next-line @repo/internal/react/no-class-components, react/prefer-stateless-function -- Stays a class like the editor-core Editor, so refs and `typeof Editor` keep their types
export default class Editor extends React.Component<EditorPropsWithInitialPluginConfiguration> {
	static defaultProps: EditorProps = {
		appearance: 'comment',
		disabled: false,
		extensionHandlers: {},
		allowHelpDialog: true,
		quickInsert: true,
	};

	// Read once per instance. Reading the gate in `render` would swap the component type if its
	// value changed while mounted, and React would remount the editor and lose its state.
	private readonly Implementation: React.ComponentType<EditorPropsWithInitialPluginConfiguration> =
		fg('platform_editor_standalone_use_copy') ? StandaloneEditor : CoreEditor;

	render(): JSX.Element {
		const { Implementation } = this;
		// eslint-disable-next-line react/jsx-props-no-spreading -- Forwards every legacy Editor prop
		return <Implementation {...this.props} />;
	}
}
