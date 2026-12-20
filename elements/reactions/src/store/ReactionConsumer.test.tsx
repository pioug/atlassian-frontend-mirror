import React from 'react';

import { act, render, screen, waitFor } from '@testing-library/react';

import { type Actions, type State, type Store } from '../types';
import { ReactionConsumer } from './ReactionConsumer';

const createStore = (): Store => ({
	getState: jest.fn(() => ({ reactions: {}, flash: {}, particleEffectByEmoji: {} })),
	onChange: jest.fn(),
	removeOnChangeListener: jest.fn(),
	getReactions: jest.fn(),
	getDetailedReaction: jest.fn(),
	addReaction: jest.fn(),
	toggleReaction: jest.fn(),
});

it('renders nothing while the store promise is unresolved', () => {
	const children = jest.fn(() => 'Loaded');
	const store = new Promise<Store>(() => {});
	const { container } = render(<ReactionConsumer store={store}>{children}</ReactionConsumer>);
	expect(container).toBeEmptyDOMElement();
	expect(children).not.toHaveBeenCalled();
});

it('renders children with empty props when no mappings are supplied', async () => {
	const store = createStore();
	const children = jest.fn(() => 'Loaded');
	render(<ReactionConsumer store={store}>{children}</ReactionConsumer>);
	await screen.findByText('Loaded');
	expect(children).toHaveBeenCalledWith({});
	expect(store.onChange).toHaveBeenCalledTimes(1);
});

it('renders children after an asynchronous store resolves', async () => {
	const store = createStore();
	let resolveStore: (value: Store) => void = () => {};
	const pending = new Promise<Store>((resolve) => {
		resolveStore = resolve;
	});
	render(<ReactionConsumer store={pending}>{() => 'Loaded asynchronously'}</ReactionConsumer>);
	expect(screen.queryByText('Loaded asynchronously')).not.toBeInTheDocument();
	await act(async () => {
		resolveStore(store);
	});
	expect(screen.getByText('Loaded asynchronously')).toBeInTheDocument();
	expect(store.onChange).toHaveBeenCalledTimes(1);
});

it('passes the current store state through the state mapper', async () => {
	const store = createStore();
	const state: State = {
		reactions: {},
		flash: { item: { emoji: true } },
		particleEffectByEmoji: {},
	};
	jest.mocked(store.getState).mockReturnValue(state);
	// @ts-expect-error - TS18048 - Value is possibly undefined.
	const mapStateToProps = jest.fn((current: State) => ({ active: current.flash.item.emoji }));
	render(
		<ReactionConsumer store={store} mapStateToProps={mapStateToProps}>
			{({ active }) => (active ? 'Active' : 'Inactive')}
		</ReactionConsumer>,
	);
	await screen.findByText('Active');
	expect(mapStateToProps).toHaveBeenCalledWith(state);
});

it('merges mapped state and actions into the child props', async () => {
	const store = createStore();
	const children = jest.fn(() => 'Mapped');
	render(
		<ReactionConsumer
			store={store}
			mapStateToProps={() => ({ count: 3 })}
			mapActionsToProps={(actions) => ({ add: actions.addReaction })}
		>
			{children}
		</ReactionConsumer>,
	);
	await screen.findByText('Mapped');
	expect(children).toHaveBeenCalledWith({ count: 3, add: store.addReaction });
});

it('rerenders mapped state when the store notifies its listener', async () => {
	const store = createStore();
	const initialState = store.getState();
	render(
		<ReactionConsumer
			store={store}
			mapStateToProps={(state) => ({ active: Boolean(state.flash.item?.emoji) })}
		>
			{({ active }) => (active ? 'Active' : 'Inactive')}
		</ReactionConsumer>,
	);
	await screen.findByText('Inactive');
	const updatedState = { ...initialState, flash: { item: { emoji: true } } };
	jest.mocked(store.getState).mockReturnValue(updatedState);
	act(() => {
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		jest.mocked(store.onChange).mock.calls[0][0](updatedState);
	});
	expect(screen.getByText('Active')).toBeInTheDocument();
});

it('reuses the mapped actions when the store actions remain the same', async () => {
	const store = createStore();
	const mapActionsToProps = jest.fn((actions: Actions) => ({ add: actions.addReaction }));
	render(
		<ReactionConsumer store={store} mapActionsToProps={mapActionsToProps}>
			{() => 'Mapped actions'}
		</ReactionConsumer>,
	);
	await screen.findByText('Mapped actions');
	act(() => {
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		jest.mocked(store.onChange).mock.calls[0][0](store.getState());
	});
	expect(mapActionsToProps).toHaveBeenCalledTimes(1);
	expect(mapActionsToProps).toHaveBeenCalledWith(store);
});

it('removes the registered store listener when unmounted', async () => {
	const store = createStore();
	const { unmount } = render(
		<ReactionConsumer store={store}>{() => 'Subscribed'}</ReactionConsumer>,
	);
	await waitFor(() => expect(store.onChange).toHaveBeenCalledTimes(1));
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	const listener = jest.mocked(store.onChange).mock.calls[0][0];
	unmount();
	expect(store.removeOnChangeListener).toHaveBeenCalledTimes(1);
	expect(store.removeOnChangeListener).toHaveBeenCalledWith(listener);
});
