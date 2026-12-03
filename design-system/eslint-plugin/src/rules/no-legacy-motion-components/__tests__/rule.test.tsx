import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'noLegacyMotionComponents' };

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('no-legacy-motion-components', rule, {
	valid: [
		{
			name: 'the same name from another package',
			code: `import { FadeIn } from '@atlaskit/heading';`,
		},
		{
			name: 'a renamed default import is not selected',
			code: `import Enter from '@atlaskit/motion/fade-in';`,
		},
		{
			name: 'JSX with no motion import',
			code: `<FadeIn />;`,
		},
	],
	invalid: [
		{
			name: 'FadeIn',
			code: `import FadeIn from '@atlaskit/motion/fade-in';`,
			errors: [error],
		},
		{
			name: 'FadeIn from another motion entrypoint',
			code: `import { FadeIn } from '@atlaskit/motion/slide-in';`,
			errors: [error],
		},
		{
			name: 'a renamed named import',
			code: `import { FadeIn as Enter } from '@atlaskit/motion/fade-in';`,
			errors: [error],
		},
		{
			name: 'a shadowed JSX name is not reported',
			code: `
				import FadeIn from '@atlaskit/motion/fade-in';
				function X() {
					const FadeIn = Other;
					return <FadeIn />;
				}
			`,
			errors: [error],
		},
		{
			name: 'a named SlideIn import',
			code: `import { SlideIn } from '@atlaskit/motion/slide-in';`,
			errors: [error],
		},
		{
			name: 'ZoomIn',
			code: `import ZoomIn from '@atlaskit/motion/zoom-in';`,
			errors: [error],
		},
		{
			name: 'ShrinkOut',
			code: `import ShrinkOut from '@atlaskit/motion/shrink-out';`,
			errors: [error],
		},
	],
});
