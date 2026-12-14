import { RuleTester, type Rule } from 'eslint';

import rule from '../../index';

const tester = new RuleTester({
	parser: require.resolve('@typescript-eslint/parser'),
	parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
});

(RuleTester as any).describe = (text: string, method: () => void) => {
	const original = expect.hasAssertions;
	describe(text, () => {
		beforeAll(() => {
			expect.hasAssertions = () => {};
		});
		afterAll(() => {
			expect.hasAssertions = original;
		});
		method();
	});
};

const reactApis = [
	'Activity',
	'ViewTransition',
	'use',
	'useActionState',
	'useOptimistic',
	'cache',
	'useEffectEvent',
	'cacheSignal',
	'addTransitionType',
	'createFactory',
];
const domApis = [
	'useFormStatus',
	'requestFormReset',
	'preload',
	'preloadModule',
	'preinit',
	'preinitModule',
	'preconnect',
	'prefetchDNS',
	'browser',
	'render',
	'hydrate',
	'unmountComponentAtNode',
	'findDOMNode',
	'unstable_renderSubtreeIntoContainer',
	'unstable_flushControlled',
	'unstable_createEventHandle',
	'unstable_runWithPriority',
];
const packages = [
	'prop-types',
	'react-dom/test-utils',
	'enzyme',
	'react-transition-group',
	'react-uid',
	'react-lifecycles-compat',
	'scheduler',
	'react-reconciler',
	'react-test-renderer',
	'react-test-renderer/shallow',
	'react-shallow-renderer',
	're-resizable',
	'react-beautiful-dnd',
	'react-router-redux',
	'react-virtualized',
	'react-onclickoutside',
	'react-base-table',
	'react-autosize-textarea',
	'react-custom-scrollbars',
	'@atlaskit/analytics',
];
const lifecycles = [
	'componentWillMount',
	'componentWillReceiveProps',
	'componentWillUpdate',
	'UNSAFE_componentWillMount',
	'UNSAFE_componentWillReceiveProps',
	'UNSAFE_componentWillUpdate',
];
const filename = '/repo/platform/packages/example/src/view.tsx';
const invalid = (code: string, name?: string) => ({
	code,
	errors: [{ messageId: 'unsafe', ...(name ? { data: { name } } : {}) }],
});

tester.run('no-unsafe-react-apis', rule, {
	valid: [
		`const bucket = {}; bucket.propTypes = 3;`,
		`const bucket = []; bucket.contextTypes = {};`,
		{
			filename: 'declaration.d.ts',
			code: `import { createFactory } from 'react'; export declare const factory: typeof createFactory;`,
		},
		`import { useState, useEffect, useSyncExternalStore } from 'react';`,
		`import { createRoot, hydrateRoot } from 'react-dom/client';`,
		`import { renderToString } from 'react-dom/server';`,
		`import { UIAnalyticsEvent } from '@atlaskit/analytics-next';`,
		`import styled from 'styled-components'; const View = styled.div\`color: red;\`;`,
		`import Loadable from 'react-loadable';`,
		`const { UIAnalyticsEvent: Event } = require('@atlaskit/analytics-next');`,
		`import React from 'react'; class View extends React.Component { static defaultProps = {}; } View.defaultProps = {};`,
		`const View = class {}; View.defaultProps = {};`,
		`class Store { use() {} cache() {} createFactory() {} }`,
		`const ReactDOM = { render() {} }; ReactDOM.render();`,
		`import DOM from 'react-dom'; function view(DOM) { DOM.render(); }`,
		`import React from 'react'; function view(React) { React.use(); }`,
		`const view = <div ref={callback} />;`,
		`import { Fragment } from 'react'; const view = <Fragment key="key" />;`,
		`const source = "ReactDOM.render()"; // ReactDOM.render() is an audit fixture`,
		`const count = migrationAudit.defaultProps; const schema = audit.propTypes;`,
		`const Fragment = (props) => null; const view = <Fragment ref={callback} />;`,
	],
	invalid: [
		...reactApis.flatMap((name) => [
			invalid(`import { ${name} as renamed } from 'react';`, name),
			invalid(`import * as R from 'react'; R.${name};`, name),
		]),
		...domApis.flatMap((name) => [
			invalid(`import { ${name} as renamed } from 'react-dom';`, name),
			invalid(`import DOM from 'react-dom'; DOM['${name}'];`, name),
		]),
		...['prerender', 'prerenderToNodeStream'].flatMap((name) => [
			invalid(`import { ${name} } from 'react-dom/static';`, name),
			invalid(`import DOM from 'react-dom/static'; DOM.${name}(html);`, name),
			invalid(`import * as DOM from 'react-dom/static'; DOM.${name}(html);`, name),
		]),
		...packages.flatMap((name) => [
			invalid(`import value from '${name}';`, name),
			invalid(`const value = require('${name}');`, name),
		]),
		...['AnalyticsDecorator', 'AnalyticsDelegate', 'withAnalytics'].flatMap((name) => [
			invalid(
				`import { ${name} as renamed } from '@atlaskit/analytics-next';`,
				'legacy analytics API',
			),
			invalid(
				`const { ${name}: renamed } = require('@atlaskit/analytics-next');`,
				'legacy analytics API',
			),
		]),
		invalid(
			`const { AnalyticsDecorator } = require('@atlaskit/analytics-next');`,
			'legacy analytics API',
		),
		...lifecycles.map((name) =>
			invalid(`class View extends React.Component { ${name}() {} }`, name),
		),
		...['propTypes', 'contextTypes', 'childContextTypes', 'getChildContext'].map((name) =>
			invalid(`function View() {} View.${name} = {};`, name),
		),
		invalid(
			`import { memo as wrap } from 'react'; const View = wrap(() => null); View.propTypes = {};`,
			'propTypes',
		),
		invalid(
			`import React from 'react'; const View = React.forwardRef(() => null); View.propTypes = {};`,
			'propTypes',
		),
		invalid(`function View() {} View.defaultProps = {};`, 'defaultProps'),
		invalid(
			`import { styled } from '@compiled/react'; const View = styled.div({}); View.defaultProps = {};`,
			'defaultProps',
		),
		invalid(
			"import { styled } from '@compiled/react'; const View = styled.div`color: red;`; View.defaultProps = {};",
			'defaultProps',
		),
		invalid(`const View = connect()(Inner); View.defaultProps = {};`, 'defaultProps'),
		invalid(`import View from './view'; View.propTypes = {};`, 'propTypes'),
		invalid(`import { View } from './views'; View.propTypes = {};`, 'propTypes'),
		invalid(`View.propTypes = {};`, 'propTypes'),
		invalid(`const DOM = require('react-dom'); DOM.render(view, root);`, 'render'),
		invalid(`const { useActionState: useStore } = require('react');`, 'useActionState'),
		invalid(`class View extends React.Component { static propTypes = {}; }`, 'propTypes'),
		invalid(
			`class View extends React.Component { getChildContext() { return {}; } }`,
			'getChildContext',
		),
		invalid(
			`class View extends React.Component { componentWillMount = () => {}; }`,
			'componentWillMount',
		),
		invalid(
			`class View extends React.Component { render() { return this.refs.input; } }`,
			'this.refs',
		),
		invalid(`const view = <div ref="input" />;`, 'string refs'),
		invalid(
			`import { Fragment as Group } from 'react'; const view = <Group ref={callback} />;`,
			'React.Fragment ref',
		),
		invalid(
			`import React from 'react'; const view = <React.Fragment ref={callback} />;`,
			'React.Fragment ref',
		),
		invalid(
			`const { Fragment: Group } = require('react'); const view = <Group ref={callback} />;`,
			'React.Fragment ref',
		),
		{
			code: 'ReactDOM.render(view, root); ReactDOM.render(view, otherRoot);',
			errors: [
				{ messageId: 'unsafe', data: { name: 'render' } },
				{ messageId: 'unsafe', data: { name: 'render' } },
			],
		},
		{ ...invalid('ReactDOM.hydrate(view, root);', 'hydrate'), filename },
	],
});

describe('filename compatibility', () => {
	it('ignores declarations with an ESLint 10 context without getFilename', () => {
		const context = { filename: 'declaration.d.ts' } as Rule.RuleContext;
		expect(rule.create(context)).toEqual({});
	});

	it('checks executable files with an ESLint 10 context without getFilename', () => {
		const context = { filename: 'example.tsx' } as Rule.RuleContext;
		expect(rule.create(context)).toHaveProperty('ImportDeclaration', expect.any(Function));
	});

	it('uses the legacy filename getter when the filename property is unavailable', () => {
		const getFilename = jest.fn(() => 'declaration.d.ts');
		const context = { getFilename } as unknown as Rule.RuleContext;
		expect(rule.create(context)).toEqual({});
		expect(getFilename).toHaveBeenCalledTimes(1);
	});
});
