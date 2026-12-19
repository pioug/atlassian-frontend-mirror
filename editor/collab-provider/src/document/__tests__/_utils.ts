import type { ConflictChanges } from '@atlaskit/editor-common/collab';
import type { DocBuilder } from '@atlaskit/editor-common/types/doc-builder';
import { EditorState, TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import type { Step } from '@atlaskit/editor-prosemirror/transform-override';
import { EditorView } from '@atlaskit/editor-prosemirror/view';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { Node, defaultSchema as schema } from '@atlaskit/editor-test-helpers/schema';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import {
	collab,
	sendableSteps,
	receiveTransaction,
	getCollabState,
	Rebaseable,
} from '@atlaskit/prosemirror-collab';

const positionExists = (position: number | undefined): boolean => typeof position === 'number';

type Pos = {
	from: number;
	to: number;
};

export class Editor {
	private view: EditorView;

	constructor(docBuilder: DocBuilder | undefined = undefined) {
		const doc = docBuilder?.(schema);

		const state = EditorState.create({
			doc,
			schema,
			plugins: [collab({})],
		});
		this.view = new EditorView(null, {
			state,
		});

		const refs = doc?.refs;
		const tr = this.view.state.tr;

		if (refs) {
			// Collapsed selection.
			if (positionExists(refs['<>'])) {
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				tr.setSelection(TextSelection.create(tr.doc, refs['<>']));
				this.view.dispatch(tr);
				// Expanded selection
			} else if (positionExists(refs['<']) || positionExists(refs['>'])) {
				if (!positionExists(refs['<'])) {
					throw new Error('A `<` ref must complement a `>` ref.');
				}
				if (!positionExists(refs['>'])) {
					throw new Error('A `>` ref must complement a `<` ref.');
				}
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				tr.setSelection(TextSelection.create(tr.doc, refs['<'], refs['>']));
				this.view.dispatch(tr);
			}
		}
	}

	setSelection(pos: number): this {
		const tr = this.view.state.tr.setSelection(TextSelection.create(this.view.state.doc, pos));
		this.sync(tr);
		return this;
	}

	insert(text: string): this {
		const tr = this.view.state.tr.insertText(text);
		this.sync(tr);
		return this;
	}

	insertEmoji(): this {
		const {
			tr,
			schema,
			selection: { from },
		} = this.view.state;
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const emoji = schema.nodes.emoji.createChecked({
			shortName: ':man_facepalming:',
			text: '🤦‍♂️',
		});
		if (emoji) {
			tr.insert(from, emoji);
		}
		this.sync(tr);
		return this;
	}

	insertAsChars(text: string): this {
		for (const char of text) {
			this.insert(char);
		}
		return this;
	}

	delete({ repeat }: { repeat: number } = { repeat: 1 }): this {
		for (let i = 0; i <= repeat; i++) {
			const { tr, selection } = this.view.state;
			this.sync(tr.delete(selection.from - 1, selection.from));
		}
		return this;
	}

	move(before: Pos, after: Pick<Pos, 'from'>): void {
		const { tr } = this.view.state;
		const slice = tr.doc.slice(before.from, before.to);
		this.sync(tr.delete(before.from, before.to).replace(after.from, undefined, slice));
	}

	rebaseWithRemoteSteps(remoteSteps: readonly Step[] | undefined): void {
		if (remoteSteps) {
			this.sync(receiveTransaction(this.view.state, remoteSteps, []));
		}
	}

	private sync(tr: Transaction) {
		this.view.dispatch(tr);
	}

	getSteps(): readonly Step[] | undefined {
		return sendableSteps(this.view.state)?.steps;
	}

	getUnconfirmed(): readonly Rebaseable[] {
		// eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
		return getCollabState(this.view.state)?.unconfirmed!;
	}

	getDoc(): Node {
		return this.view.state.doc;
	}

	getTr(): Transaction {
		return this.view.state.tr;
	}

	applyDeleted(deleted: ConflictChanges['deleted'][number]): Node {
		const tr = this.view.state.tr.replace(deleted.from, deleted.from, deleted.local);
		return tr.doc;
	}
	applyInserted(inserted: ConflictChanges['inserted'][number]): Node {
		const tr = this.view.state.tr.replace(inserted.from, inserted.to, inserted.local);
		return tr.doc;
	}
}
