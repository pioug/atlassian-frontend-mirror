export type HoldOptions = Readonly<{
	/** Defaults to true. Set to false for a silent hold. */
	isVisualHold?: boolean;
	type?: 'network' | 'bundle' | 'render' | 'other';
}>;
