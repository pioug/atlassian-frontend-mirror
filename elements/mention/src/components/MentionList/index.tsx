import React from 'react';

import { type MentionDescription, type OnMentionEvent } from '../../types';
import { actualMouseMove } from '../../util/actual-mouse-move';
import debug from '../../util/logger';
import type { Position } from '../../util/mouse';
import { mouseLocation } from '../../util/mouse-location';
import type MentionItem from '../MentionItem';
import { MentionItemWithRef } from '../MentionItem';
import MentionListError from '../MentionListError';
import MessagesIntlProvider from '../MessagesIntlProvider';
import Scrollable from '../Scrollable';
import { MentionListStyle } from './styles';

function wrapIndex(mentions: MentionDescription[], index: number): number {
	const len = mentions.length;
	let newIndex = index;
	while (newIndex < 0 && len > 0) {
		newIndex += len;
	}
	return newIndex % len;
}

function getKey(index: number, mentions?: MentionDescription[]): string | undefined {
	return mentions && mentions[index] && mentions[index].id;
}

function getIndex(key: string, mentions?: MentionDescription[]): number | undefined {
	let index: number | undefined;
	if (mentions) {
		index = 0;
		// @ts-expect-error - TS2532 - TS2532: Object is possibly 'undefined'.
		while (index < mentions.length && mentions[index].id !== key) {
			index++;
		}
		if (index === mentions.length) {
			index = undefined;
		}
	}
	return index;
}

export interface Props {
	initialHighlightElement?: React.ReactElement | null;
	mentions: MentionDescription[];
	onSelection?: OnMentionEvent;
	resourceError?: Error;
}

export interface State {
	selectedIndex: number;
	selectedKey?: string;
}

export interface Items {
	[index: string]: MentionItem;
}

export default class MentionList extends React.PureComponent<Props, State> {
	private lastMousePosition: Position | undefined;
	private scrollable?: Scrollable | null;
	private itemsRefs: Map<string, React.RefObject<HTMLDivElement>>;

	constructor(props: Props) {
		super(props);
		this.itemsRefs = new Map<string, React.RefObject<HTMLDivElement>>();
		this.setDefaultSelectionState();
	}

	createItemRef(key: string): React.RefObject<HTMLDivElement> {
		const itemRef = React.createRef<HTMLDivElement>();
		this.itemsRefs.set(key, itemRef);
		return itemRef;
	}

	getItemRef(key: string): React.RefObject<HTMLDivElement> | undefined {
		return this.itemsRefs.get(key);
	}

	// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
	UNSAFE_componentWillReceiveProps(nextProps: Props): void {
		// adjust selection
		const { mentions } = nextProps;
		const { selectedKey } = this.state;
		if (mentions) {
			if (!selectedKey) {
				// don't explicitly set any selected index and go with default behaviour
				return;
			}

			for (let i = 0; i < mentions.length; i++) {
				// @ts-expect-error - TS2532 - TS2532: Object is possibly 'undefined'.
				if (selectedKey === mentions[i].id) {
					this.setState({
						selectedIndex: i,
					});
					return;
				}
			}

			// existing selection not in results so clear any current selection state and go with default behaviour
			this.setDefaultSelectionState();
		}
	}

	componentDidUpdate(): void {
		const { mentions } = this.props;
		const { selectedIndex } = this.state;
		if (mentions && mentions[selectedIndex]) {
			this.revealItem(mentions[selectedIndex].id);
		}
		// FIXME - a React version of this _may_ be required for Confluence
		// integration tests. Will remove / fix once known
		// emit(elem, mentionListRenderedEvent);
	}

	// API
	selectNext = (): void => {
		const newIndex = wrapIndex(this.props.mentions, this.state.selectedIndex + 1);
		this.selectIndex(newIndex);
	};

	selectPrevious = (): void => {
		const newIndex = wrapIndex(this.props.mentions, this.state.selectedIndex - 1);
		this.selectIndex(newIndex);
	};

	selectIndex = (index: number, callback?: () => any): void => {
		const { mentions } = this.props;
		this.setState(
			{
				selectedIndex: index,
				selectedKey: getKey(index, mentions),
			},
			callback,
		);
	};

	selectId = (id: string, callback?: () => any): void => {
		const { mentions } = this.props;
		const index = getIndex(id, mentions);
		if (index !== undefined) {
			this.setState(
				{
					selectedIndex: index,
					selectedKey: id,
				},
				callback,
			);
		}
	};

	chooseCurrentSelection = (): void => {
		const { mentions, onSelection } = this.props;
		const { selectedIndex } = this.state;
		const selectedMention = mentions && mentions[selectedIndex || 0];
		debug('ak-mention-list.chooseCurrentSelection', selectedMention);
		if (onSelection && selectedMention) {
			onSelection(selectedMention);
		}
	};

	mentionsCount = (): number => {
		const { mentions } = this.props;
		return (mentions && mentions.length) || 0;
	};

	// Internal
	private revealItem(key: string): void {
		const itemRef = this.getItemRef(key);
		if (itemRef && this.scrollable) {
			itemRef && this.scrollable.revealRef(itemRef);
		}
	}

	/**
	 * The default selection state is to chose index 0 and not have any particular key selected
	 */
	private setDefaultSelectionState(): void {
		this.state = {
			selectedIndex: 0,
			selectedKey: undefined,
		};
	}

	private selectIndexOnHover = (mention: MentionDescription, event?: React.SyntheticEvent<any>) => {
		if (!event) {
			return;
		}

		const mousePosition = mouseLocation(event as React.MouseEvent<any>);
		if (actualMouseMove(this.lastMousePosition, mousePosition)) {
			this.selectId(mention.id);
		}
		this.lastMousePosition = mousePosition;
	};

	private itemSelected = (mention: MentionDescription) => {
		this.selectId(mention.id, () => {
			this.chooseCurrentSelection();
		});
	};

	private renderItems(): React.JSX.Element | null {
		const { mentions } = this.props;

		if (mentions && mentions.length) {
			return (
				<div>
					{this.props.initialHighlightElement}
					{mentions.map((mention, idx) => {
						const key = mention.id;
						const ref = this.createItemRef(key);
						const item = (
							<MentionItemWithRef
								mention={mention}
								selected={this.isSelectedMention(mention, idx)}
								key={key}
								onMouseMove={this.selectIndexOnHover}
								/* Cannot use onclick, as onblur will close the element, and prevent
								 * onClick from firing.
								 */
								onSelection={this.itemSelected}
								ref={ref}
							/>
						);
						return item;
					})}
				</div>
			);
		}
		return null;
	}

	private isSelectedMention(mention: MentionDescription, index: number): boolean {
		const { selectedKey } = this.state;
		return selectedKey ? selectedKey === mention.id : index === 0;
	}

	private handleScrollableRef = (ref: Scrollable | null) => {
		this.scrollable = ref;
	};

	render(): React.JSX.Element {
		const { mentions, resourceError } = this.props;
		const hasMentions = mentions && mentions.length;

		// If we get an error, but existing mentions are displayed, lets
		// just continue to show the existing mentions we have
		const mustShowError = resourceError && !hasMentions;

		let errorSection: React.JSX.Element | undefined;
		let resultSection: React.JSX.Element | undefined;
		if (mustShowError) {
			errorSection = <MentionListError error={resourceError} />;
		} else if (hasMentions) {
			resultSection = <Scrollable ref={this.handleScrollableRef}>{this.renderItems()}</Scrollable>;
		}

		return (
			<MessagesIntlProvider>
				<MentionListStyle empty={!hasMentions && !resourceError}>
					{errorSection}
					{resultSection}
				</MentionListStyle>
			</MessagesIntlProvider>
		);
	}
}
