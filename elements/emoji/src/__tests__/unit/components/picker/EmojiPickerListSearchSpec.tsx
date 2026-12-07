import React, { useState } from 'react';

import { act, fireEvent, screen } from '@testing-library/react';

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

	it('shows the initial query when a hidden search box is made visible', () => {
		const onChange = jest.fn();
		const { rerender } = renderWithIntl(
			<EmojiPickerListSearch isVisible={false} query="wave" resultsCount={0} onChange={onChange} />,
		);
		expect(screen.queryByRole('searchbox')).toBeNull();

		rerender(<EmojiPickerListSearch query="wave" resultsCount={0} onChange={onChange} />);

		expect(screen.getByRole('searchbox')).toHaveValue('wave');
		expect(onChange).not.toHaveBeenCalled();
	});
});
