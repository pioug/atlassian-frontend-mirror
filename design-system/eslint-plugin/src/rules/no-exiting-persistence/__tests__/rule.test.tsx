import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'noExitingPersistence' };

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('no-exiting-persistence', rule, {
	valid: [
		{
			name: 'the same name from another package',
			code: `
				import { ExitingPersistence } from '@atlaskit/modal';
				<ExitingPersistence />;
			`,
		},
		{
			name: 'a hook imported from another package',
			code: `
				import { useExitingPersistence } from 'some-other-package';
				useExitingPersistence();
			`,
		},
		{
			name: 'JSX with no motion import',
			code: `<ExitingPersistence />;`,
		},
	],
	invalid: [
		{
			name: 'a named ExitingPersistence import',
			code: `import { ExitingPersistence } from '@atlaskit/motion/exiting-persistence';`,
			errors: [error],
		},
		{
			name: 'a renamed ExitingPersistence import',
			code: `import { ExitingPersistence as Exit } from '@atlaskit/motion/exiting-persistence';`,
			errors: [error],
		},
		{
			name: 'a default ExitingPersistence import',
			code: `import ExitingPersistence from '@atlaskit/motion/exiting-persistence';`,
			errors: [error],
		},
		{
			name: 'useExitingPersistence',
			code: `import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';`,
			errors: [error],
		},
	],
});
