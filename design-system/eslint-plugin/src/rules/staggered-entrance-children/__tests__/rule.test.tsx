import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'staggeredEntranceChildren' };

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('staggered-entrance-children', rule, {
	valid: [
		{
			name: 'a direct Motion child',
			code: `<StaggeredEntrance><Motion /></StaggeredEntrance>`,
		},
		{
			name: 'a map of Motion with a key',
			code: `
				<StaggeredEntrance>
					{items.map((item) => (
						<Motion key={item.id} />
					))}
				</StaggeredEntrance>
			`,
		},
		{
			name: 'a map callback that returns a helper is not followed',
			code: `
				<StaggeredEntrance>
					{items.map((item) => renderItem(item))}
				</StaggeredEntrance>
			`,
		},
		{
			name: 'a direct fragment is not selected',
			code: `
				<StaggeredEntrance>
					<>
						<div />
					</>
				</StaggeredEntrance>
			`,
		},
		{
			name: 'a mapped Motion with only a spread attribute',
			code: `
				<StaggeredEntrance>
					{items.map((item) => (
						<Motion {...item} />
					))}
				</StaggeredEntrance>
			`,
		},
	],
	invalid: [
		{
			name: 'a direct element that is not Motion',
			code: `<StaggeredEntrance><div /></StaggeredEntrance>`,
			errors: [error],
		},
		{
			name: 'a map of Motion with no key',
			code: `
				<StaggeredEntrance>
					{items.map((item) => (
						<Motion />
					))}
				</StaggeredEntrance>
			`,
			errors: [error],
		},
		{
			name: 'a map that returns another element',
			code: `
				<StaggeredEntrance>
					{items.map(function (item) {
						return <div key={item.id} />;
					})}
				</StaggeredEntrance>
			`,
			errors: [error],
		},
		{
			name: 'a map that returns a fragment',
			code: `
				<StaggeredEntrance>
					{items.map((item) => (
						<>
							<Motion key={item.id} />
						</>
					))}
				</StaggeredEntrance>
			`,
			errors: [error],
		},
	],
});
