import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = (specifier: string) => ({
	messageId: 'noThirdPartyMotion',
	data: { specifier },
});

tester.run('no-third-party-motion', rule, {
	valid: [
		{
			name: 'Design System motion',
			code: `import Motion from '@atlaskit/motion/entering/motion';`,
		},
		{
			name: 'packages whose name starts with a banned package name',
			code: `
				import a from 'motion-utils';
				import b from 'react-lottie-light';
				import c from 'gsap-core';
				import d from 'framer-motion-utils';
			`,
		},
		{
			name: 'a string that is not a module specifier',
			code: `const text = "import { motion } from 'motion/react'";`,
		},
		{
			name: 'require and dynamic import',
			code: `
				const loaded = require('motion/react');
				const lazy = import('lottie-web');
			`,
		},
		{
			name: 'a mock call',
			code: `jest.mock('framer-motion', () => ({}));`,
		},
	],
	invalid: [
		{
			name: 'motion/react',
			code: `import { motion } from 'motion/react';`,
			errors: [error('motion/react')],
		},
		{
			name: 'the motion package',
			code: `import { animate } from 'motion';`,
			errors: [error('motion')],
		},
		{
			name: 'lottie-web',
			code: `import lottie from 'lottie-web';`,
			errors: [error('lottie-web')],
		},
		{
			name: 'a type import',
			code: `import type { AnimationItem } from 'lottie-web';`,
			errors: [error('lottie-web')],
		},
		{
			name: 'react-transition-group subpath',
			code: `import Transition from 'react-transition-group/Transition';`,
			errors: [error('react-transition-group/Transition')],
		},
		{
			name: 'gsap',
			code: `import gsap from 'gsap';`,
			errors: [error('gsap')],
		},
	],
});
