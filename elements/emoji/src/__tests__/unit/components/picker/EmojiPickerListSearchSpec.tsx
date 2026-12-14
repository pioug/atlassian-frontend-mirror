import React, { useState } from 'react';

import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { EmojiPickerListSearch } from '../../../../components/picker/EmojiPickerListSearch';
import { EMOJI_SEARCH_DEBOUNCE } from '../../../../util/constants';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiPickerListSearch', () => {
	afterEach(() => jest.useRealTimers());

	it('focuses the search box and announces the count after a debounced change', () => {
		jest.useFakeTimers();
		const onChange = jest.fn();
		function Search() {
			const [query, setQuery] = useState('');
			return (
				<EmojiPickerListSearch
					query={query}
					autoFocus
					resultsCount={2}
					onChange={(value) => {
						setQuery(value);
						onChange(value);
					}}
				/>
			);
		}
		renderWithIntl(<Search />);
		const input = screen.getByRole('searchbox');
		const status = screen.getByRole('status');
		act(() => jest.advanceTimersByTime(16));

		expect(input).toHaveFocus();
		expect(status).toBeEmptyDOMElement();

		fireEvent.change(input, { target: { value: 'w' } });
		fireEvent.change(input, { target: { value: 'wave' } });
		act(() => jest.advanceTimersByTime(EMOJI_SEARCH_DEBOUNCE - 1));
		expect(onChange).not.toHaveBeenCalled();
		act(() => jest.advanceTimersByTime(1));
		expect(onChange.mock.calls).toEqual([['wave']]);
		expect(status).toHaveTextContent('Found 2 emojis');

		fireEvent.change(input, { target: { value: '' } });
		act(() => jest.advanceTimersByTime(EMOJI_SEARCH_DEBOUNCE));
		expect(status).toHaveTextContent('Seeing all emojis');
	});

	it.each([
		['Emoji name', failGate],
		['Search emoji by name', passGate],
	] as const)('supports keyboard entry into the search box labelled %s', async (name, setGate) => {
		setGate('platform_ally_emoji_fixes_various');
		const user = userEvent.setup();
		function Search() {
			const [query, setQuery] = useState('');
			return <EmojiPickerListSearch query={query} resultsCount={0} onChange={setQuery} />;
		}
		const { container } = renderWithIntl(<Search />);
		const search = screen.getByRole('searchbox', { name });

		await user.tab();
		expect(search).toHaveFocus();
		await user.keyboard('w');
		expect(search).toHaveValue('w');
		await expect(container).toBeAccessible();
	});

	it('shows the initial query when a hidden search box is made visible', async () => {
		const onChange = jest.fn();
		const { container, rerender } = renderWithIntl(
			<EmojiPickerListSearch isVisible={false} query="wave" resultsCount={0} onChange={onChange} />,
		);
		expect(screen.queryByRole('searchbox')).toBeNull();
		await expect(container).toBeAccessible();

		rerender(<EmojiPickerListSearch query="wave" resultsCount={0} onChange={onChange} />);

		expect(screen.getByRole('searchbox')).toHaveValue('wave');
		expect(onChange).not.toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});
});
