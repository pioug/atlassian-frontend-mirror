export type HoldOptions = Readonly<{
	/** Defaults to false. Set to true when the hold's owner renders a loading cue. */
	isVisualHold?: boolean;
	type?: 'network' | 'bundle' | 'render' | 'other';
}>;
