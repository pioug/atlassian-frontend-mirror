import React from 'react';

import { fireEvent, screen } from '@testing-library/react';
import { createIntl } from 'react-intl';

import { AddOwnEmoji } from '../../../../components/common/AddEmoji';
import { renderWithIntl } from '../../_testing-library';

const intl = createIntl({ locale: 'en' });

describe('AddOwnEmoji', () => {
	it('omits the action when uploads are disabled', () => {
		renderWithIntl(<AddOwnEmoji intl={intl} uploadEnabled={false} onOpenUpload={jest.fn()} />);

		expect(screen.queryByRole('button')).toBeNull();
	});

	it('opens the upload panel without bubbling or default behavior', () => {
		const onOpenUpload = jest.fn();
		const onAncestorClick = jest.fn();
		renderWithIntl(
			<div onClick={onAncestorClick}>
				<AddOwnEmoji intl={intl} uploadEnabled onOpenUpload={onOpenUpload} />
			</div>,
		);

		const didNotPreventDefault = fireEvent.click(screen.getByRole('button', { name: 'Add emoji' }));

		expect(onOpenUpload).toHaveBeenCalledTimes(1);
		expect(didNotPreventDefault).toBe(false);
		expect(onAncestorClick).toHaveBeenCalledTimes(0);
	});
});
