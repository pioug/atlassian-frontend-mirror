/**
 * Metadata for the animated icons in `src/animated`, shown in the Icon Explorer on the Animated icon page.
 *
 * Unlike `metadata-core`, this file is written by hand. Every animated icon must have an entry, keyed by its
 * file name in `src/animated`; a unit test enforces this.
 */
export interface AnimatedIconMetadata {
	/**
	 * Default component name for the icon
	 */
	componentName: string;

	/**
	 * Package path to the icon component
	 */
	package: string;

	/**
	 * Single purpose icons should only be used for the purposes listed in `usage`.
	 */
	categorization: 'single-purpose' | 'multi-purpose';

	/**
	 * Usage guidelines for the icon
	 */
	usage?: string;

	/**
	 * Additional keywords used to assist in search/lookup of an icon
	 */
	keywords: string[];

	/**
	 * What the animation does, similar to `keywords`, to help find an icon by its motion. Uses these terms:
	 * `draw` (stroke drawn or erased), `scale`, `move`, `rotate`, `fade`, `flip`, followed by one of
	 * `interruptible`, `partially-interruptible` (only during the first part of the motion) or `not-interruptible`.
	 */
	characteristics: string[];

	/**
	 * The name of the team owning the icon
	 */
	team: string;

	/**
	 * The status of the icon
	 */
	status?: 'draft' | 'ready-to-publish' | 'published' | 'modified' | 'deprecated';
}

/**
 * Animated icons are only for the Rovo prompt starter cards.
 */
const USAGE = 'Single purpose - Reserved for Rovo prompt starter cards.';

// TODO(DSP-26149): placeholder values, to be replaced with the confirmed metadata for each icon.
const metadata: Record<string, AnimatedIconMetadata> = {
	'ai-generative-remove-silence': {
		keywords: ['ai-generative-remove-silence', 'remove silence', 'silence', 'audio', 'AI'],
		characteristics: ['smooth', 'deliberate', 'continuous'],
		componentName: 'AiGenerativeRemoveSilenceIcon',
		package: '@atlaskit/icon/animated/ai-generative-remove-silence',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'ai-generative-text': {
		keywords: ['ai-generative-text', 'write', 'draft', 'pencil', 'AI'],
		characteristics: ['brisk', 'precise', 'light'],
		componentName: 'AiGenerativeTextIcon',
		package: '@atlaskit/icon/animated/ai-generative-text',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'ai-generative-text-summary': {
		keywords: ['ai-generative-text-summary', 'summarize', 'summarise', 'summary', 'AI'],
		characteristics: ['crisp', 'precise', 'orderly'],
		componentName: 'AiGenerativeTextSummaryIcon',
		package: '@atlaskit/icon/animated/ai-generative-text-summary',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'ai-search': {
		keywords: ['ai-search', 'search', 'find', 'lens', 'AI'],
		characteristics: ['soft', 'curious', 'unhurried'],
		componentName: 'AiSearchIcon',
		package: '@atlaskit/icon/animated/ai-search',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'book-open': {
		keywords: ['book-open', 'book', 'knowledgebase article'],
		characteristics: ['lively', 'springy', 'lifelike'],
		componentName: 'BookOpenIcon',
		package: '@atlaskit/icon/animated/book-open',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'list-checklist': {
		keywords: ['list', 'check mark', 'to-do', 'requirements', 'checklist', 'work type'],
		characteristics: ['brisk', 'crisp', 'light'],
		componentName: 'ListChecklistIcon',
		package: '@atlaskit/icon/animated/list-checklist',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'magic-wand': {
		keywords: ['magic-wand', 'magic', 'wand', 'suggestion'],
		characteristics: ['playful', 'springy', 'light'],
		componentName: 'MagicWandIcon',
		package: '@atlaskit/icon/animated/magic-wand',
		usage: USAGE,
		categorization: 'multi-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	scales: {
		keywords: ['scales', 'rule', 'law'],
		characteristics: ['measured', 'weighty', 'settling'],
		componentName: 'ScalesIcon',
		package: '@atlaskit/icon/animated/scales',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	shapes: {
		keywords: ['shapes', 'objects', 'whiteboard', 'asset', 'graphic'],
		characteristics: ['playful', 'orderly', 'unhurried'],
		componentName: 'ShapesIcon',
		package: '@atlaskit/icon/animated/shapes',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	signature: {
		keywords: ['signature', 'sign', 'handwriting'],
		characteristics: ['elegant', 'flowing', 'smooth'],
		componentName: 'SignatureIcon',
		package: '@atlaskit/icon/animated/signature',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	'text-review': {
		keywords: ['text-review', 'review', 'check', 'proofread', 'AI'],
		characteristics: ['measured', 'confident', 'clean'],
		componentName: 'TextReviewIcon',
		package: '@atlaskit/icon/animated/text-review',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
	whiteboard: {
		keywords: ['whiteboard', 'shapes', 'canvas', 'draw'],
		characteristics: ['playful', 'unhurried', 'lively'],
		componentName: 'WhiteboardIcon',
		package: '@atlaskit/icon/animated/whiteboard',
		usage: USAGE,
		categorization: 'single-purpose',
		team: 'Design System Team',
		status: 'published',
	},
};

export default metadata;
