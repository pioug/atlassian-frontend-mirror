import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

tester.run('use-modal-title', rule, {
	valid: [
		`
import Foo from 'bar';
import { ModalHeader } from '@atlaskit/modal-dialog';

<Foo>
	<div />
</Foo>
`,
		`
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		<ModalTitle>Modal title</ModalTitle>
	</ModalHeader>
</ModalDialog>
`,
		`
import ModalDialog, { ModalHeader as AkModalHeader, ModalTitle as AkModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<AkModalHeader>
		<div>
			<AkModalTitle>Modal title</AkModalTitle>
		</div>
	</AkModalHeader>
</ModalDialog>
`,
		`
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<ModalHeader>
		{() => <ModalTitle>Modal title</ModalTitle>}
	</ModalHeader>
</ModalDialog>
`,
		`
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<ModalHeader>
		{isTitleVisible && <ModalTitle>Modal title</ModalTitle>}
	</ModalHeader>
</ModalDialog>
`,
		`
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<ModalHeader>
		<ModalTitle>Modal title</ModalTitle>
	</ModalHeader>
</ModalDialog>
`,
		// Deeply chained ternaries — the original containsModalTitle recursed into both
		// branches of every ConditionalExpression, producing 2^D call-frames for depth D.
		// The stack-based implementation delegates to ESLint's own traversal instead.
		`
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		{a ? b ? c ? <ModalTitle>T</ModalTitle> : null : null : null}
	</ModalHeader>
</ModalDialog>
`,
		// Nested arrow functions — the original rule recursed into ArrowFunctionExpression
		// bodies, which could be arbitrarily deep.
		`
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<ModalHeader>
		{items.map(() => <ModalTitle>T</ModalTitle>)}
	</ModalHeader>
</ModalDialog>
`,
		// ModalTitle inside a nested array expression
		`
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		{[<ModalTitle key="t">T</ModalTitle>]}
	</ModalHeader>
</ModalDialog>
`,
		// ModalTitle inside a JSX fragment
		`
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		<><ModalTitle>T</ModalTitle></>
	</ModalHeader>
</ModalDialog>
`,
	],
	invalid: [
		{
			code: `
import Foo from 'bar';
import { ModalHeader } from '@atlaskit/modal-dialog';

<Foo>
	<ModalHeader />
</Foo>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
		{
			code: `
import ModalDialog, { ModalHeader } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader />
</ModalDialog>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
		{
			code: `
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		<div>Header body</div>
	</ModalHeader>
</ModalDialog>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
		{
			code: `
import ModalDialog, { ModalHeader, ModalTitle } from '@atlaskit/modal-dialog';

<ModalDialog>
	<ModalHeader>
		{showActions && <span>Actions</span>}
	</ModalHeader>
</ModalDialog>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
		{
			code: `
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import AkModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<AkModalHeader>
		<div>Header body</div>
	</AkModalHeader>
</ModalDialog>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
		{
			code: `
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import AkModalTitle from '@atlaskit/modal-dialog/modal-title';
import AkModalHeader from '@atlaskit/modal-dialog/modal-header';

<ModalDialog>
	<AkModalHeader>
		<div>Header body</div>
	</AkModalHeader>
</ModalDialog>
`,
			errors: [{ messageId: 'modalHeaderMissingModalTitle' }],
		},
	],
});
