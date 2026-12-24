/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React from 'react';
import { PureComponent } from 'react';

import { css, jsx } from '@compiled/react';

const gridStyles = css({
	display: 'flex',
	flexWrap: 'wrap',
	flexDirection: 'row',
});

const itemStyles = css({
	flex: '1 1 0',
	margin: 10,
});

export const Grid = ({ children }: React.PropsWithChildren<unknown>): JSX.Element => (
	<div css={gridStyles}>{children}</div>
);

export const Item = ({ children }: React.PropsWithChildren<unknown>): JSX.Element => (
	<div css={itemStyles}>{children}</div>
);

export const dumpRef = (ref: HTMLElement | null): void => {
	console.log('Content HTML', ref && ref.outerHTML);
};

export const action = (action: string) => (): void => {
	console.log({ action });
};

interface Props {
	render: (
		taskStates: Map<string, boolean>,
		onChangeListener: (taskId: string, done: boolean) => void,
	) => JSX.Element;
}

interface State {
	tick: number;
}

export class TaskStateManager extends PureComponent<Props, State> {
	private taskStates = new Map<string, boolean>();

	constructor(props: Props) {
		super(props);
		this.state = {
			tick: 0,
		};
	}

	private onChangeListener = (taskId: string, done: boolean) => {
		action('onChange')();
		this.taskStates.set(taskId, done);
		this.setState({ tick: this.state.tick + 1 });
	};

	render(): JSX.Element {
		return <div>{this.props.render(this.taskStates, this.onChangeListener)}</div>;
	}
}
