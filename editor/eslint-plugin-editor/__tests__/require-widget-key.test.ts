/** @jest-environment node */

import { rule } from '../rules/require-widget-key';
import { tsRuleTester } from './utils/_tester';

tsRuleTester.run('require-widget-key', rule, {
	valid: [
		"import { Decoration } from '@atlaskit/editor-prosemirror/view'; Decoration.widget(p, f, { 'key': id });",
		"import { Decoration } from '@atlaskit/editor-prosemirror/view'; Decoration.widget(p, f, { [propertyName]: id });",
		"import { Decoration } from '@atlaskit/editor-prosemirror/view'; Decoration.widget(...args);",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, { key: id } satisfies WidgetSpec);",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, opts as WidgetSpec);",
		"import * as pm from 'some-other-view-library'; pm.Decoration.widget(p, f, {side:1});",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, { key: id });",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, { ...spec });",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, opts);",
		"import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; function draw(D) { D.widget(p, f) }",
	],
	invalid: [
		{
			code: "import { Decoration } from '@atlaskit/editor-prosemirror/view'; Decoration.widget(p, f, { side: 1 });",
			errors: [{ messageId: 'review' }],
		},
		{
			code: "import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, { side: 1 } satisfies WidgetSpec);",
			errors: [{ messageId: 'review' }],
		},
		{
			code: "import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, ({ side: 1 } as WidgetSpec)!);",
			errors: [{ messageId: 'review' }],
		},
		{
			code: "import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f, <WidgetSpec>{ side: 1 });",
			errors: [{ messageId: 'review' }],
		},
		{
			code: "import { Decoration as D } from '@atlaskit/editor-prosemirror/view'; D.widget(p, f);",
			errors: [{ messageId: 'review' }],
		},
		{
			code: "import * as pm from '@atlaskit/editor-prosemirror/view'; pm.Decoration.widget(p, f, {side:1});",
			errors: [{ messageId: 'review' }],
		},
	],
});
