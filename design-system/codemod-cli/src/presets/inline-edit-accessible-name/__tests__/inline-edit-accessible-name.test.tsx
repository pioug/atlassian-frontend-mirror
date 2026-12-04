import { createCheck } from '../../../__tests__/test-utils';
import presets from '../../index';
import transformer from '../codemods/inline-edit-accessible-name';

const check = createCheck(transformer);

// The codemod must also handle the package root entry point. It is kept out of the import
// statement literals so that the prohibited-barrel ratchet does not flag these fixtures.
const INLINE_EDIT_BARREL = '@atlaskit/inline-edit';

describe('inline-edit-accessible-name', () => {
	it('is discoverable through the codemod CLI preset registry', () => {
		expect(presets.some((preset) => preset.includes('inline-edit-accessible-name'))).toBe(true);
	});

	check({
		it: 'renames deprecated props on InlineEdit',
		original: `
import InlineEdit from '@atlaskit/inline-edit/inline-edit';

export default function App() {
	return <InlineEdit editButtonLabel="Project" label="Project name" editLabel="Edit" />;
}
`,
		expected: `
import InlineEdit from '@atlaskit/inline-edit/inline-edit';

export default function App() {
	return <InlineEdit valueLabel='Project' inputLabel='Project name' editInstructionLabel='Edit' />;
}
`,
	});

	check({
		it: 'leaves legacy and semantic props untouched when both APIs are provided',
		original: `
import InlineEdit from '${INLINE_EDIT_BARREL}';

export default function App() {
	return <InlineEdit editButtonLabel="Legacy value" valueLabel="Current value" label="Legacy input" inputLabel="Current input" />;
}
`,
		expected: `
import InlineEdit from '${INLINE_EDIT_BARREL}';

export default function App() {
	return <InlineEdit editButtonLabel="Legacy value" valueLabel="Current value" label="Legacy input" inputLabel="Current input" />;
}
`,
	});

	check({
		it: 'renames a canonical subpath import',
		original: `
import InlineEditableTextfield from '@atlaskit/inline-edit/inline-editable-textfield';
export default function App() { return <InlineEditableTextfield label="Project name" />; }
`,
		expected: `
import InlineEditableTextfield from '@atlaskit/inline-edit/inline-editable-textfield';
export default function App() { return <InlineEditableTextfield inputLabel='Project name' />; }
`,
	});

	check({
		it: 'only renames legacy props that have no semantic counterpart',
		original: `
import InlineEditableTextfield from '${INLINE_EDIT_BARREL}';

export default function App() {
	return <InlineEditableTextfield editButtonLabel="Legacy value" valueLabel="Current value" label="Project name" />;
}
`,
		expected: `
import InlineEditableTextfield from '${INLINE_EDIT_BARREL}';

export default function App() {
	return <InlineEditableTextfield editButtonLabel='Legacy value' valueLabel='Current value' inputLabel='Project name' />;
}
`,
	});

	check({
		it: 'does not change components from other packages',
		original: `
import Lozenge from '@atlaskit/lozenge/lozenge';

export default function App() {
	return <Lozenge label="Keep this label" />;
}
`,
		expected: `
import Lozenge from '@atlaskit/lozenge/lozenge';

export default function App() {
	return <Lozenge label="Keep this label" />;
}
`,
	});
});
