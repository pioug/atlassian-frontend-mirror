import React from 'react';

import {
	type Action,
	type BoundActions,
	createActionsHook,
	createContainer,
	createStateHook,
	createStore,
	type HookActionsFunction,
	type HookStateFunction,
	type Store as StoreType,
} from 'react-sweet-state';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuidv4 } from 'uuid';

import type { DatasourceDataResponseItem } from '@atlaskit/linking-types/datasource';

type Actions = typeof actions;

type UniqueIdentifier = string;

export interface DatasourceItem {
	ari: string | undefined;
	data: DatasourceDataResponseItem;
	entityType: string | undefined;
	integrationKey: string | undefined;
}

export interface State {
	items: Record<UniqueIdentifier, DatasourceItem>;
}

const getInitialState: () => State = () => ({
	items: {},
});

export const actions = {
	onUpdateItem:
		(id: string, data: DatasourceDataResponseItem): Action<State, void, void> =>
		({ setState, getState }) => {
			const oldItems = { ...getState().items };
			const oldItem = oldItems[id];
			if (!oldItem) {
				return;
			}
			setState({
				// @ts-expect-error - TS2322 - Value may be undefined.
				items: {
					...oldItems,
					[id]: {
						...oldItem,
						data: {
							...data,
							ari: oldItem.data.ari,
						},
					},
				},
			});
		},
	onAddItems:
		(
			items: DatasourceDataResponseItem[],
			integrationKey: string | undefined,
			entityType: string | undefined,
		): Action<State, void, string[]> =>
		({ setState, getState }) => {
			const oldItems = { ...getState().items };
			const [newItemIds, newItems] = items.reduce<[Array<string>, State['items']]>(
				([ids, itemMap], item) => {
					const ari = typeof item['ari']?.data === 'string' ? item['ari'].data : undefined;
					// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
					const id = ari ?? uuidv4();

					return [
						[...ids, id],
						{
							...itemMap,
							[id]: {
								ari,
								entityType,
								integrationKey,
								data: {
									...oldItems[id]?.data,
									...item,
								},
							},
						},
					];
				},
				[[], oldItems],
			);

			setState({
				items: newItems,
			});

			return newItemIds;
		},
};

export const Store: StoreType<
	State,
	{
		onAddItems: (
			items: DatasourceDataResponseItem[],
			integrationKey: string | undefined,
			entityType: string | undefined,
		) => Action<State, void, string[]>;
		onUpdateItem: (id: string, data: DatasourceDataResponseItem) => Action<State, void, void>;
	}
> = createStore<State, Actions>({
	name: 'datasource-store',
	initialState: getInitialState(),
	actions,
});

export const useDatasourceItem: HookStateFunction<
	DatasourceItem | undefined,
	{
		id: string;
	}
> = createStateHook<State, Actions, DatasourceItem | undefined, { id: string }>(Store, {
	selector: (state, { id }) => state.items[id],
});

export const useDatasourceActions: HookActionsFunction<
	BoundActions<
		State,
		{
			onAddItems: (
				items: DatasourceDataResponseItem[],
				integrationKey: string | undefined,
				entityType: string | undefined,
			) => Action<State, void, string[]>;
			onUpdateItem: (id: string, data: DatasourceDataResponseItem) => Action<State, void, void>;
		}
	>
> = createActionsHook(Store);

const Container = createContainer(Store);

export const StoreContainer = ({ children }: { children: JSX.Element }): React.JSX.Element => {
	return <Container scope="datasource">{children}</Container>;
};
