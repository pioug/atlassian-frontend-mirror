import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'noSpotlightTransition' };

tester.run('no-spotlight-transition', rule, {
	valid: [
		{
			name: 'SpotlightTransition from another package',
			code: `import { SpotlightTransition } from '@atlaskit/spotlight';`,
		},
		{
			name: 'another export from onboarding',
			code: `import { Spotlight } from '@atlaskit/onboarding';`,
		},
	],
	invalid: [
		{
			name: 'a named import',
			code: `import { SpotlightTransition } from '@atlaskit/onboarding';`,
			errors: [error],
		},
		{
			name: 'a renamed import still uses the imported name',
			code: `import { SpotlightTransition as Transition } from '@atlaskit/onboarding';`,
			errors: [error],
		},
	],
});
