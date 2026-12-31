import { PluginKey } from '@atlaskit/editor-prosemirror/state';

type AutoDetectResult = 'detected' | 'noneDetected';

export type AutoDetectEntry = {
	autoDetectedLanguage?: string;
	detectionResult?: AutoDetectResult;
	isPending?: boolean;
	lastObservedFirstLine: string;
	lastObservedText: string;
	pos: number;
};

export type AutoDetectState = {
	languageDetectionMap: Record<string, AutoDetectEntry>;
};

export const autoDetectPluginKey: PluginKey<AutoDetectState> = new PluginKey<AutoDetectState>(
	'codeBlockAutoDetectPlugin',
);
