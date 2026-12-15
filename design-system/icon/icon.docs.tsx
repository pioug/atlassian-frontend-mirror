import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

// Every animated icon has the same API and guidance; only its glyph and motion differ.
const animatedIcon = {
	status: 'early-access',
	usageGuidelines: [
		'Animated icons are single purpose: they are reserved for Rovo prompt starter cards.',
		'Wrap the icon and its interactive element in AnimatedIconTrigger (@atlaskit/icon/animated-icon-trigger) to play it on hover, focus or click, or call reanimate() on the icon ref to play it from code.',
		'Animated icons always render at 16px and do not take a size prop.',
		'Do not replace the animation with your own: it plays once and is skipped when someone prefers reduced motion.',
	],
	accessibilityGuidelines: [
		'Provide a label when the icon has no accompanying text; set label to an empty string when adjacent text already conveys its meaning.',
		'Never rely on the animation alone to convey meaning: it does not play when someone prefers reduced motion.',
	],
	examples: [
		{
			name: 'Animated icon',
			description: 'An animated icon in a button, played on hover and focus by AnimatedIconTrigger',
			source: `${__dirname}/examples/ai/animated-icon.tsx`,
		},
	],
	categories: ['images-and-icons'],
} satisfies Partial<NonNullable<StructuredContentSource['components']>[number]>;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Icon',
			description:
				'An icon is a symbol representing a command, device, directory, or common action.',
			status: 'general-availability',
			import: {
				name: 'IconNew',
				package: '@atlaskit/icon/components/icon-new',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use icons to enhance visual communication',
				'Choose icons that clearly represent their function',
				'Maintain consistent icon style and size',
				'Use appropriate icon sizes for different contexts',
				'Consider cultural and contextual icon meanings',
			],
			contentGuidelines: [
				'Use clear, recognizable icon symbols',
				'Ensure icons are culturally appropriate',
				'Maintain visual consistency across icon sets',
				'Use appropriate icon labels and descriptions',
			],
			accessibilityGuidelines: [
				'Provide appropriate alt text or labels for icons',
				'Use meaningful icon choices that convey clear meaning',
				'Ensure sufficient color contrast for icon visibility',
				'Consider icon size for touch targets',
				'Use consistent iconography across the interface',
			],
			examples: [
				{
					name: 'Icon',
					description: 'Icon example',
					source: `${__dirname}/examples/ai/icon.tsx`,
				},
			],
			keywords: ['icon', 'symbol', 'command', 'device', 'directory', 'action', 'visual'],
			categories: ['images-and-icons'],
		},
		{
			name: 'IconTile',
			description:
				'A tile component that displays an icon with customizable background, shape, and appearance.',
			status: 'release-candidate',
			import: {
				name: 'IconTile',
				package: '@atlaskit/icon/icon-tile',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			usageGuidelines: [
				'Use for icon presentation with background styling',
				'Choose appropriate size and appearances',
				'Maintain consistent sizing across tiles',
				'Use for visual emphasis or categorization',
			],
			contentGuidelines: [
				'Use clear, recognizable icons',
				'Choose appropriate colors and shapes',
				'Ensure visual consistency across tiles',
			],
			accessibilityGuidelines: [
				'Provide appropriate labels for icon tiles',
				'Ensure sufficient color contrast',
				'Use meaningful icon choices',
				'Consider touch target sizes',
			],
			examples: [
				{
					name: 'Icon Tile',
					description: 'Icon Tile example',
					source: `${__dirname}/examples/ai/icon-tile.tsx`,
				},
			],
			keywords: ['icon', 'tile', 'container', 'background', 'shape', 'appearance'],
			categories: ['images-and-icons'],
		},
		{
			...animatedIcon,
			name: 'AiGenerativeRemoveSilenceIcon',
			description:
				'An animated icon for removing silence from audio with AI. It plays its animation once when triggered.',
			import: {
				name: 'AiGenerativeRemoveSilenceIcon',
				package: '@atlaskit/icon/animated/ai-generative-remove-silence',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'remove silence', 'silence', 'audio', 'AI', 'motion'],
		},
		{
			...animatedIcon,
			name: 'AiGenerativeTextIcon',
			description:
				'An animated icon for writing or drafting text with AI. It plays its animation once when triggered.',
			import: {
				name: 'AiGenerativeTextIcon',
				package: '@atlaskit/icon/animated/ai-generative-text',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'write', 'draft', 'pencil', 'AI', 'motion'],
		},
		{
			...animatedIcon,
			name: 'AiGenerativeTextSummaryIcon',
			description:
				'An animated icon for summarizing text with AI. It plays its animation once when triggered.',
			import: {
				name: 'AiGenerativeTextSummaryIcon',
				package: '@atlaskit/icon/animated/ai-generative-text-summary',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'summarize', 'summarise', 'summary', 'AI', 'motion'],
		},
		{
			...animatedIcon,
			name: 'AiSearchIcon',
			description:
				'An animated icon for searching with AI. It plays its animation once when triggered.',
			import: {
				name: 'AiSearchIcon',
				package: '@atlaskit/icon/animated/ai-search',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'search', 'find', 'lens', 'AI', 'motion'],
		},
		{
			...animatedIcon,
			name: 'BookOpenIcon',
			description:
				'An animated icon for an open book, such as a knowledge base article. It plays its animation once when triggered.',
			import: {
				name: 'BookOpenIcon',
				package: '@atlaskit/icon/animated/book-open',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'book', 'knowledge base article', 'motion'],
		},
		{
			...animatedIcon,
			name: 'ListChecklistIcon',
			description:
				'An animated icon for a checklist or to-do list. It plays its animation once when triggered.',
			import: {
				name: 'ListChecklistIcon',
				package: '@atlaskit/icon/animated/list-checklist',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'list', 'check mark', 'to-do', 'checklist', 'motion'],
		},
		{
			...animatedIcon,
			name: 'MagicWandIcon',
			description:
				'An animated icon for a magic wand, such as a suggestion. It plays its animation once when triggered.',
			import: {
				name: 'MagicWandIcon',
				package: '@atlaskit/icon/animated/magic-wand',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'magic', 'wand', 'suggestion', 'motion'],
		},
		{
			...animatedIcon,
			name: 'ScalesIcon',
			description:
				'An animated icon for scales, such as a rule or comparison. It plays its animation once when triggered.',
			import: {
				name: 'ScalesIcon',
				package: '@atlaskit/icon/animated/scales',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'scales', 'rule', 'law', 'motion'],
		},
		{
			...animatedIcon,
			name: 'ShapesIcon',
			description:
				'An animated icon for shapes, such as objects or assets. It plays its animation once when triggered.',
			import: {
				name: 'ShapesIcon',
				package: '@atlaskit/icon/animated/shapes',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'shapes', 'objects', 'asset', 'graphic', 'motion'],
		},
		{
			...animatedIcon,
			name: 'SignatureIcon',
			description:
				'An animated icon for a handwritten signature. It plays its animation once when triggered.',
			import: {
				name: 'SignatureIcon',
				package: '@atlaskit/icon/animated/signature',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'signature', 'sign', 'handwriting', 'motion'],
		},
		{
			...animatedIcon,
			name: 'TextReviewIcon',
			description:
				'An animated icon for reviewing or proofreading text. It plays its animation once when triggered.',
			import: {
				name: 'TextReviewIcon',
				package: '@atlaskit/icon/animated/text-review',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'review', 'check', 'proofread', 'AI', 'motion'],
		},
		{
			...animatedIcon,
			name: 'WhiteboardIcon',
			description:
				'An animated icon for a whiteboard or canvas. It plays its animation once when triggered.',
			import: {
				name: 'WhiteboardIcon',
				package: '@atlaskit/icon/animated/whiteboard',
				type: 'default',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			keywords: ['animated icon', 'whiteboard', 'canvas', 'draw', 'motion'],
		},
	],
	utilities: [
		{
			kind: 'function',
			name: 'getIconLoader',
			description:
				'Returns a function that dynamically imports the core icon for a canonical kebab-case name, or null when the name is unknown. Deprecated icons can still be loaded until they are deleted.',
			status: 'early-access',
			import: {
				name: 'getIconLoader',
				package: '@atlaskit/icon/core-icon-loaders',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			signature: 'getIconLoader(name: string): CoreIconImporter | null',
			usageGuidelines: [
				'Use only when the icon is known at runtime; use the static per-icon entry points when it is known at build time.',
				'Pass canonical kebab-case names (the CoreIconName type) and handle the null result for unknown names.',
				'To render an icon by name, prefer LoadableIcon from @atlaskit/icon-loader.',
			],
			keywords: ['icon', 'loader', 'dynamic', 'lazy', 'runtime'],
			categories: ['images-and-icons'],
		},
		{
			kind: 'constant',
			name: 'coreIconNames',
			description:
				'The canonical kebab-case names of the non-deprecated core icons that getIconLoader can resolve, for validating or listing names at runtime.',
			status: 'early-access',
			import: {
				name: 'coreIconNames',
				package: '@atlaskit/icon/core-icon-names',
				type: 'named',
				packagePath: __dirname,
				packageJson: require('./package.json'),
			},
			type: 'readonly [CoreIconName, ...CoreIconName[]]',
			usageGuidelines: [
				'Import only where the names are needed as values, such as a schema enum. To load an icon, use getIconLoader, which does not include this list.',
			],
			keywords: ['icon', 'names', 'registry'],
			categories: ['images-and-icons'],
		},
	],
};

export default documentation;
