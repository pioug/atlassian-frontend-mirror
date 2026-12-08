export type EditorCelebration = { effect: 'holiday-car' };

export interface EditorCelebrationProvider {
	off: (event: 'editor:celebration', listener: (payload: EditorCelebration) => void) => void;
	on: (event: 'editor:celebration', listener: (payload: EditorCelebration) => void) => void;
	sendEditorCelebration: (effect: EditorCelebration['effect']) => void;
}

export function supportsEditorCelebrations(
	provider: object,
): provider is EditorCelebrationProvider {
	return (
		'sendEditorCelebration' in provider &&
		typeof provider.sendEditorCelebration === 'function' &&
		'on' in provider &&
		typeof provider.on === 'function' &&
		'off' in provider &&
		typeof provider.off === 'function'
	);
}
