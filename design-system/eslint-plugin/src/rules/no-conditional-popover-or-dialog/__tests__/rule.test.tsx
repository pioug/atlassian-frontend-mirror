import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const popoverImport = `import { Popover } from '@atlaskit/top-layer/popover';`;
const dialogImport = `import { Dialog } from '@atlaskit/top-layer/dialog';`;

function error({ name, openProp = 'isOpen' }: { name: string; openProp?: string }) {
	return { messageId: 'noConditionalPopoverOrDialog', data: { name, openProp } };
}

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('no-conditional-popover-or-dialog', rule, {
	valid: [
		{
			name: 'a Popover kept mounted',
			code: `${popoverImport}
				const view = <Popover isOpen={isOpen} onClose={close}><div /></Popover>;`,
		},
		{
			name: 'a Dialog kept mounted',
			code: `${dialogImport}
				const view = <Dialog isOpen={isOpen} onClose={close} label="Settings" />;`,
		},
		{
			name: 'a Popover in a render prop of a conditional element',
			code: `${popoverImport}
				const view = <div>{isVisible && <List renderItem={() => <Popover isOpen />} />}</div>;`,
		},
		{
			name: 'a Popover after an early return that renders something',
			code: `${popoverImport}
				function View({ isOpen }: { isOpen: boolean }) {
					if (!isOpen) {
						return <Fallback />;
					}
					return <Popover isOpen />;
				}`,
		},
		{
			name: 'a Popover after an early return, that opens with its own isOpen',
			code: `${popoverImport}
				function View({ isLoading, isOpen }: { isLoading: boolean; isOpen: boolean }) {
					if (isLoading) {
						return null;
					}
					return <Popover isOpen={isOpen} />;
				}`,
		},
		{
			name: 'a Popover returned with no guard',
			code: `${popoverImport}
				function View() {
					return <Popover isOpen />;
				}`,
		},
		{
			name: 'a Popover after ??, that opens with its own isOpen',
			code: `${popoverImport}
				const view = <div>{content ?? <Popover isOpen={isOpen} />}</div>;`,
		},
		{
			name: 'a Popover from another package',
			code: `import { Popover } from 'other-library';
				const view = <div>{isOpen && <Popover />}</div>;`,
		},
		{
			name: 'a component with the same name and no import',
			code: `const view = <div>{isOpen && <Dialog />}</div>;`,
		},
		{
			name: 'another top-layer export',
			code: `import { PopoverSurface } from '@atlaskit/top-layer/popover-surface';
				const view = <div>{isOpen && <PopoverSurface />}</div>;`,
		},
		{
			name: 'a conditional prop on a Popover',
			code: `${popoverImport}
				const view = <Popover isOpen={isOpen}>{isOpen ? <div /> : null}</Popover>;`,
		},
		{
			name: 'a Popover mounted on the first open, then kept mounted',
			code: `${popoverImport}
				const view = <div>{hasOpened && <Popover isOpen={isOpen} />}</div>;`,
		},
		{
			name: 'a feature gate that picks the layer',
			code: `${dialogImport}
				const view = fg('gate') ? <Dialog isOpen={isOpen} label="Settings" /> : <Legacy isOpen={isOpen} />;`,
		},
		{
			name: 'a ternary that renders the layer when another value is false',
			code: `${popoverImport}
				const view = <div>{isLoading ? <Spinner /> : <Popover isOpen={isOpen} />}</div>;`,
		},
		{
			name: 'props that are spread, with no isOpen',
			code: `${popoverImport}
				const view = <div>{isOpen && <Popover {...props} />}</div>;`,
		},
		{
			name: 'a feature gate that picks a layer that is always open',
			code: `${dialogImport}
				const view = fg('gate') ? <Dialog isOpen label="Loading" /> : <Legacy />;`,
		},
		{
			name: 'a feature gate that picks a layer that is always open, in the second branch',
			code: `${popoverImport}
				const view = fg('gate') ? <Legacy /> : <Popover isOpen={true} />;`,
		},
		{
			name: 'a Popup kept mounted',
			code: `import Popup from '@atlaskit/popup';
				const view = <Popup isOpen={isOpen} onClose={close} trigger={trigger} content={content} />;`,
		},
		{
			name: 'a Popup mounted on the first open, then kept mounted',
			code: `import { Popup } from '@atlaskit/popup';
				const view = <div>{hasOpened && <Popup isOpen={isOpen} trigger={trigger} content={content} />}</div>;`,
		},
		{
			name: 'an uncontrolled DropdownMenu that a condition mounts',
			code: `import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
				const view = <div>{canEdit && <DropdownMenu trigger="More" />}</div>;`,
		},
		{
			name: 'the default export of another dropdown-menu entry point',
			code: `import DropdownItem from '@atlaskit/dropdown-menu/dropdown-item';
				const view = <div>{isOpen && <DropdownItem isOpen />}</div>;`,
		},
		{
			name: 'an InlineDialog with no isOpen, which is closed',
			code: `import InlineDialog from '@atlaskit/inline-dialog';
				const view = <div>{canHelp && <InlineDialog content={content}><button /></InlineDialog>}</div>;`,
		},
		{
			name: 'a spotlight PopoverContent with spread props',
			code: `import { PopoverContent } from '@atlaskit/spotlight/popover-content';
				const view = <div>{isShown && <PopoverContent {...props} />}</div>;`,
		},
		{
			name: 'a spotlight PopoverContent kept mounted',
			code: `import { PopoverContent } from '@atlaskit/spotlight/popover-content';
				const view = <PopoverContent isVisible={isShown} dismiss={dismiss} placement="bottom-end" />;`,
		},
		{
			name: 'a feature gate that picks a spotlight PopoverContent with no isVisible',
			code: `import { PopoverContent } from '@atlaskit/spotlight/popover-content';
				const view = fg('gate') ? <PopoverContent dismiss={dismiss} placement="bottom-end" /> : <Legacy />;`,
		},
		{
			name: 'a default import, by name, from another dropdown-menu entry point',
			code: `import { default as DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
				const view = <div>{isOpen && <DropdownItem isOpen />}</div>;`,
		},
		{
			name: 'a modal dialog, which is made to be mounted only while it is open',
			code: `import ModalDialog, { ModalTransition } from '@atlaskit/modal-dialog';
				const view = <ModalTransition>{isOpen && <ModalDialog onClose={close} />}</ModalTransition>;`,
		},
	],
	invalid: [
		{
			name: 'a Popover as the direct && operand',
			code: `${popoverImport}
				const view = <div>{isOpen && <Popover isOpen />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popover as the direct && operand, wrapped in parentheses',
			code: `${popoverImport}
				const view = <div>{isOpen && (<Popover isOpen><div /></Popover>)}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Dialog as a direct ternary branch',
			code: `${dialogImport}
				const view = <div>{isOpen ? <Dialog isOpen label="Settings" /> : null}</div>;`,
			errors: [error({ name: 'Dialog' })],
		},
		{
			name: 'a Dialog as the second ternary branch',
			code: `${dialogImport}
				const view = <div>{isClosed ? null : <Dialog isOpen label="Settings" />}</div>;`,
			errors: [error({ name: 'Dialog' })],
		},
		{
			name: 'a conditional outside JSX',
			code: `${popoverImport}
				function View({ isOpen }: { isOpen: boolean }) {
					return isOpen ? <Popover isOpen /> : null;
				}`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a renamed import',
			code: `import { Popover as TopLayerPopover } from '@atlaskit/top-layer/popover/popover';
				const view = <div>{isOpen && <TopLayerPopover isOpen />}</div>;`,
			errors: [error({ name: 'TopLayerPopover' })],
		},
		{
			name: 'a Dialog from the dialog-content entry point',
			code: `import { Dialog } from '@atlaskit/top-layer/dialog-content';
				const view = <div>{isOpen && <Dialog isOpen label="Settings" />}</div>;`,
			errors: [error({ name: 'Dialog' })],
		},
		{
			name: 'isOpen set to the && condition',
			code: `${popoverImport}
				const view = <div>{isOpen && <Popover isOpen={isOpen} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to one part of the && condition',
			code: `${popoverImport}
				const view = <div>{user && state.isOpen && <Popover isOpen={state.isOpen} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to true',
			code: `${popoverImport}
				const view = <div>{isVisible && <Popover isOpen={true} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to the ternary test',
			code: `${dialogImport}
				const view = <div>{isOpen ? <Dialog isOpen={isOpen} label="Settings" /> : null}</div>;`,
			errors: [error({ name: 'Dialog' })],
		},
		{
			name: 'isOpen set to the negated ternary test, in the second branch',
			code: `${popoverImport}
				const view = <div>{!isOpen ? null : <Popover isOpen={isOpen} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to the ternary test, when the other branch renders something',
			code: `${popoverImport}
				const view = <div>{isOpen ? <Popover isOpen={isOpen} /> : <Other />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to the negation of a ternary test, in the second branch',
			code: `${popoverImport}
				const view = <div>{isOpen ? null : <Popover isOpen={!isOpen} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to one part of a negated && test, in the second branch',
			code: `${popoverImport}
				const view = <div>{!(user && isOpen) ? null : <Popover isOpen={isOpen} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popover after ||',
			code: `${popoverImport}
				const view = <div>{isClosed || <Popover isOpen />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'isOpen set to the negation of the || condition',
			code: `${popoverImport}
				const view = <div>{isClosed || <Popover isOpen={!isClosed} />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popover after ??',
			code: `${popoverImport}
				const view = <div>{content ?? <Popover isOpen />}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popover inside an element that a condition mounts',
			code: `${popoverImport}
				const view = <div>{isVisible && <div><Popover isOpen /></div>}</div>;`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Dialog inside a fragment that a ternary mounts',
			code: `${dialogImport}
				const view = <div>{isOpen ? <><Dialog isOpen={isOpen} label="Settings" /></> : null}</div>;`,
			errors: [error({ name: 'Dialog' })],
		},
		{
			name: 'a Popover after an early return null',
			code: `${popoverImport}
				function View({ isOpen }: { isOpen: boolean }) {
					if (!isOpen) {
						return null;
					}
					return <Popover isOpen />;
				}`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popover in an element, after an early return with no value',
			code: `${popoverImport}
				function View({ isOpen }: { isOpen: boolean }) {
					if (!isOpen) return;
					return <div><Popover isOpen={isOpen} /></div>;
				}`,
			errors: [error({ name: 'Popover' })],
		},
		{
			name: 'a Popup',
			code: `import { Popup } from '@atlaskit/popup';
				const view = <div>{isOpen && <Popup isOpen trigger={trigger} content={content} />}</div>;`,
			errors: [error({ name: 'Popup' })],
		},
		{
			name: 'a Popup as the default import',
			code: `import Popup from '@atlaskit/popup';
				const view = <div>{isOpen ? <Popup isOpen={isOpen} trigger={trigger} content={content} /> : null}</div>;`,
			errors: [error({ name: 'Popup' })],
		},
		{
			name: 'a Popup as a default import, by name',
			code: `import { default as AkPopup } from '@atlaskit/popup';
				const view = <div>{isOpen && <AkPopup isOpen trigger={trigger} content={content} />}</div>;`,
			errors: [error({ name: 'AkPopup' })],
		},
		{
			name: 'a compositional Popup',
			code: `import { Popup } from '@atlaskit/popup/compositional/popup';
				const view = <div>{isOpen && <Popup isOpen><div /></Popup>}</div>;`,
			errors: [error({ name: 'Popup' })],
		},
		{
			name: 'a DropdownMenu',
			code: `import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
				const view = <div>{isOpen && <DropdownMenu isOpen={isOpen} trigger="More" />}</div>;`,
			errors: [error({ name: 'DropdownMenu' })],
		},
		{
			name: 'a DropdownMenu as the default import, renamed',
			code: `import AkDropdownMenu from '@atlaskit/dropdown-menu';
				const view = <div>{isOpen && <AkDropdownMenu isOpen trigger="More" />}</div>;`,
			errors: [error({ name: 'AkDropdownMenu' })],
		},
		{
			name: 'an InlineDialog',
			code: `import InlineDialog from '@atlaskit/inline-dialog';
				const view = <div>{isOpen && <InlineDialog isOpen content={content}><button /></InlineDialog>}</div>;`,
			errors: [error({ name: 'InlineDialog' })],
		},
		{
			name: 'a PopupSelect',
			code: `import { PopupSelect } from '@atlaskit/select';
				const view = <div>{isOpen && <PopupSelect isOpen options={options} target={target} />}</div>;`,
			errors: [error({ name: 'PopupSelect' })],
		},
		{
			name: 'a Drawer',
			code: `import Drawer from '@atlaskit/drawer';
				const view = <div>{isOpen && <Drawer isOpen onClose={close} label="Settings" />}</div>;`,
			errors: [error({ name: 'Drawer' })],
		},
		{
			name: 'a spotlight PopoverContent with no isVisible, which is open',
			code: `import { PopoverContent } from '@atlaskit/spotlight/popover-content';
				const view = <div>{isShown && <PopoverContent dismiss={dismiss} placement="bottom-end" />}</div>;`,
			errors: [error({ name: 'PopoverContent', openProp: 'isVisible' })],
		},
		{
			name: 'a spotlight PopoverContent with isVisible set to the condition',
			code: `import { PopoverContent } from '@atlaskit/spotlight/popover-content';
				const view = <div>{isShown && <PopoverContent isVisible={isShown} dismiss={dismiss} placement="bottom-end" />}</div>;`,
			errors: [error({ name: 'PopoverContent', openProp: 'isVisible' })],
		},
	],
});
