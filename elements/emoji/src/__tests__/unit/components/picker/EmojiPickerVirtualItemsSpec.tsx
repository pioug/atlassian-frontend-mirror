import React from 'react';

import { screen } from '@testing-library/react';

import { AbstractItem } from '../../../../components/picker/AbstractItem';
import { CategoryHeadingItem } from '../../../../components/picker/CategoryHeadingItem';
import { sizes } from '../../../../components/picker/EmojiPickerSizes';
import type {
	RenderItem,
	VirtualItem,
} from '../../../../components/picker/EmojiPickerVirtualItems';
import { EmojisRowItem } from '../../../../components/picker/EmojisRowItem';
import { LoadingItem } from '../../../../components/picker/LoadingItem';
import { NoResultsItem } from '../../../../components/picker/NoResultsItem';
import { virtualItemRenderer } from '../../../../components/picker/virtualItemRenderer';
import { EmojiPickerListContextProvider } from '../../../../context/EmojiPickerListContext';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

function context(index: number) {
	return { index, key: index, start: 0, end: 40, size: 40, lane: 0 };
}

describe('emoji picker virtual items', () => {
	it('reserves the expected heights for loading, heading, emoji and no-results rows', () => {
		const heading = new CategoryHeadingItem({ id: 'CUSTOM', title: 'Team emoji' });
		const loading = new LoadingItem();
		const row = new EmojisRowItem({
			category: 'CUSTOM',
			title: 'Team emoji',
			showDelete: false,
			emojis: [teamWaveEmoji],
		});
		const noResults = new NoResultsItem({ onOpenUpload: jest.fn(), uploadEnabled: true });

		expect([heading.height, loading.height, row.height, noResults.height]).toEqual([
			sizes.categoryHeadingHeight,
			sizes.loadingRowHeight,
			sizes.emojiRowHeight,
			sizes.noResultsHeight,
		]);
	});

	it('renders the row at the virtual index and forwards its focus coordinates', () => {
		const rows = [
			new LoadingItem(),
			new EmojisRowItem({
				category: 'CUSTOM',
				title: 'Team emoji',
				showDelete: false,
				emojis: [teamWaveEmoji],
			}),
			new NoResultsItem({ onOpenUpload: jest.fn(), uploadEnabled: true }),
		];

		const { rerender } = renderWithIntl(
			<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 0 }}>
				{virtualItemRenderer(rows, context(1))}
			</EmojiPickerListContextProvider>,
		);
		expect(screen.getByRole('button')).toHaveAttribute('data-focus-index', '1-0');
		expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');

		rerender(virtualItemRenderer(rows, context(2)));
		expect(screen.getByRole('button', { name: 'Add custom emoji' })).toBeInTheDocument();

		rerender(virtualItemRenderer(rows, context(5)));
		expect(screen.queryByRole('button')).toBeNull();
	});

	it('can render the heading and the loading indicator as standalone rows', () => {
		const rows = [
			new CategoryHeadingItem({ id: 'CUSTOM', title: 'Team emoji' }),
			new LoadingItem(),
		];
		const { rerender } = renderWithIntl(virtualItemRenderer(rows, context(0)));

		expect(screen.getByRole('heading', { name: 'Team emoji' })).toBeInTheDocument();

		rerender(virtualItemRenderer(rows, context(1)));
		expect(screen.queryByRole('heading')).toBeNull();
		expect(screen.getByTestId('spinner-wrapper')).toBeVisible();
	});
});

describe('AbstractItem', () => {
	it('makes constructor props and height available when rendering a row', () => {
		class StaticItem extends AbstractItem<{ title: string }> {
			renderItem: RenderItem = () => <div>{this.props.title}</div>;
		}

		const row: VirtualItem<{ title: string }> = new StaticItem({ title: 'Custom emoji' }, 42);
		renderWithIntl(<>{row.renderItem(context(0))}</>);

		expect(row.height).toBe(42);
		expect(screen.getByText('Custom emoji')).toBeInTheDocument();
	});
});
