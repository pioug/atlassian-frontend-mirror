import outdent from 'outdent';

import { tester } from '../../../../__tests__/utils/_tester';
import rule from '../index';

const platformEvaluationAPIs = [
	{
		source: '@atlaskit/platform-feature-flags/fg',
		name: 'fg',
		args: "'my_gate'",
	},
	{
		source: '@atlaskit/platform-feature-flags/getBooleanFF',
		name: 'getBooleanFF',
		args: "'my_gate'",
	},
	{
		source: '@atlaskit/platform-feature-experiments/exp-val',
		name: 'expVal',
		args: "'my_exp', 'variant', 'control'",
	},
	{
		source: '@atlaskit/platform-feature-experiments/is-experiment-enabled',
		name: 'isExperimentEnabled',
		args: "'my_exp'",
	},
	{
		source: '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure',
		name: 'UNSAFE_expValNoExposure',
		args: "'my_exp', 'variant', 'control'",
	},
];

tester.run('feature-flags/no-module-level-eval', rule, {
	valid: [
		...platformEvaluationAPIs.map(({ source, name, args }) => ({
			name: `${name} evaluated inside a function (Platform subpath)`,
			code: outdent`
                import { ${name} } from '${source}';

                const read = () => ${name}(${args});
            `,
		})),
		{
			name: 'Platform resolver, experiment overrides and component wrapper at module level',
			code: outdent`
                import { setBooleanFeatureFlagResolver } from '@atlaskit/platform-feature-flags/setBooleanFeatureFlagResolver';
                import { UNSAFE_overrideExperiment } from '@atlaskit/platform-feature-experiments/dev-override';
                import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';

                setBooleanFeatureFlagResolver(() => false);
                UNSAFE_overrideExperiment('my_exp', { isEnabled: true });
                const Component = componentWithFG('my_gate', NewComponent, OldComponent);
            `,
		},
		{
			name: 'Locally shadowed Platform gate does not evaluate the imported gate',
			code: outdent`
                import { fg } from '@atlaskit/platform-feature-flags/fg';

                {
                    const fg = () => false;
                    const value = fg();
                }
            `,
		},
		{
			name: 'Platform evaluation function name from an unrelated import',
			code: "import { expVal } from 'some-other-lib'; const value = expVal('my_exp');",
		},
		{
			name: 'Statsig subpath evaluations inside a function and initialization at module level',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';

                FeatureGates.initialize({});
                const read = () => [
                    FeatureGates.checkGate('my_gate'),
                    FeatureGates.getExperimentValue('my_exp', 'variant', 'control'),
                ];
            `,
		},
		{
			name: 'Renamed Jira experiment evaluated inside a function',
			code: "import { expVal } from '@jira/platform__feature-experiments'; const read = () => expVal('exp', 'key', false);",
		},
		{
			name: 'Variable declaration within arrow function',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                const Component = () => {
                    const ff1 = ff('flag');
                }
            `,
		},
		{
			name: 'Boolean within arrow function',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                const someFunction = () => {
                    if(ff('flag')) {
                        return true;
                    }
                }
            `,
		},
		{
			name: 'Immediate call within a function',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                function someFunction() {
                    return ff('flag');
                }
            `,
		},

		{
			name: 'Does not affect other function calls in global scope',
			code: outdent`
                import { foo } from 'foo-lib'
                import { ff } from '@atlassian/jira-feature-flagging';

                foo();
            `,
		},
		{
			name: 'Variable declaration within an arrow function with different import source',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging-using-meta';

                const Component = () => {
                    const ff1 = ff('flag');
                }
            `,
		},
		{
			name: 'Class field',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                export class Component {
                    value = ff('flag') ? 'newValue' : 'oldValue';
                }
            `,
		},
		{
			name: 'expValEquals inside arrow function (editor statsig)',
			code: outdent`
                import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

                const Component = () => {
                    const isEnabled = expValEquals('my_exp', 'isEnabled', true);
                    return isEnabled;
                }
            `,
		},
		{
			name: 'editorExperiment inside arrow function (editor statsig)',
			code: outdent`
                import { editorExperiment } from '@atlaskit/tmp-editor-statsig/experiments';

                const Component = () => {
                    return editorExperiment('my_exp', true);
                }
            `,
		},
		{
			name: 'dynamicConfigStringListIncludes inside arrow function (editor statsig)',
			code: outdent`
                import { dynamicConfigStringListIncludes } from '@atlaskit/tmp-editor-statsig/dynamic-config-value-contains';

                const Component = () => {
                    return dynamicConfigStringListIncludes('my_config', 'value');
                }
            `,
		},
		{
			name: 'FeatureGates.checkGate inside arrow function (statsig client)',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client';

                const Component = () => {
                    return FeatureGates.checkGate('my_gate') ? 'new' : 'old';
                }
            `,
		},
		{
			name: 'FeatureGates.checkGate inside function declaration (statsig client)',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client';

                function isEnabled() {
                    return FeatureGates.checkGate('my_gate');
                }
            `,
		},
		{
			name: 'checkGate from unrelated import is not flagged',
			code: outdent`
                import FeatureGates from 'some-other-lib';

                const flag = FeatureGates.checkGate('my_gate');
            `,
		},
	],
	invalid: [
		...platformEvaluationAPIs.flatMap(({ source, name, args }) => [
			{
				name: `${name} evaluated at module level (Platform subpath)`,
				code: outdent`
                    import { ${name} } from '${source}';

                    const value = ${name}(${args});
                `,
				errors: [{ messageId: 'noModuleLevelEval' }],
			},
			{
				name: `Aliased ${name} evaluated at module level (Platform subpath)`,
				code: outdent`
                    import { ${name} as readValue } from '${source}';

                    const value = readValue(${args});
                `,
				errors: [{ messageId: 'noModuleLevelEval' }],
			},
		]),
		{
			name: 'Statsig subpath evaluations at module level',
			code: outdent`
                import Gates from '@atlaskit/feature-gate-js-client/feature-gates';

                const gate = Gates.checkGate('my_gate');
                const experiment = Gates.getExperimentValue('my_exp', 'variant', 'control');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }, { messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Renamed Jira experiment evaluated at module level',
			code: "import { expVal } from '@jira/platform__feature-experiments'; const value = expVal('exp', 'key', false);",
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Immediate call',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                ff('flag');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Module level storage into a variable',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                const flag = ff('flag');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Module level collection',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                const collection = [ff('flag') ? 0 : 1];
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Module level object',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';

                const object = {
                    isEnabled: ff('flag')
                }
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'Module level with boolean',
			code: outdent`
                import { ff } from '@atlassian/jira-feature-flagging';
                import { NewComp } from 'new';
                import { OldComp } from 'old';

                export const Component = ff('flag') ? NewComp : OldComp;
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		// This test fails unsure what the environment difference is between Jira + Platform.
		// {
		// 	name: 'Static class field',
		// 	code: outdent`
		//             import { ff } from '@atlassian/jira-feature-flagging';

		//             export class Component {
		//                 static value = ff('flag') ? 'newValue' : 'oldValue';
		//             }
		//         `,
		// 	errors: [{ messageId: 'noModuleLevelEval' }],
		// },
		{
			name: 'expValEquals at module level (editor statsig)',
			code: outdent`
                import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

                const arrowsList = new Set(
                    !expValEquals('my_exp', 'isEnabled', true)
                        ? ['ArrowRight', 'ArrowLeft']
                        : ['ArrowRight'],
                );
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'expVal at module level (editor statsig)',
			code: outdent`
                import { expVal } from '@atlaskit/tmp-editor-statsig/expVal';

                const value = expVal('my_exp', 'variant', 'control');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'editorExperiment at module level (editor statsig)',
			code: outdent`
                import { editorExperiment } from '@atlaskit/tmp-editor-statsig/experiments';

                const isEnabled = editorExperiment('my_exp', true);
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'expValEqualsNoExposure at module level (editor statsig)',
			code: outdent`
                import { expValEqualsNoExposure } from '@atlaskit/tmp-editor-statsig/exp-val-equals-no-exposure';

                const isEnabled = expValEqualsNoExposure('my_exp', 'isEnabled', true);
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'dynamicConfigStringListIncludes at module level (editor statsig)',
			code: outdent`
                import { dynamicConfigStringListIncludes } from '@atlaskit/tmp-editor-statsig/dynamic-config-value-contains';

                const isAllowed = dynamicConfigStringListIncludes('my_config', 'value');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'FeatureGates.checkGate stored into a module level variable (statsig client)',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client';

                const isEnabled = FeatureGates.checkGate('my_gate');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'FeatureGates.checkGate in a module level ternary (statsig client)',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client';
                import { NewComp } from 'new';
                import { OldComp } from 'old';

                export const Component = FeatureGates.checkGate('my_gate') ? NewComp : OldComp;
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
		{
			name: 'FeatureGates.getExperimentValue at module level (statsig client)',
			code: outdent`
                import FeatureGates from '@atlaskit/feature-gate-js-client';

                const variant = FeatureGates.getExperimentValue('my_exp', 'variant', 'control');
            `,
			errors: [{ messageId: 'noModuleLevelEval' }],
		},
	],
});
