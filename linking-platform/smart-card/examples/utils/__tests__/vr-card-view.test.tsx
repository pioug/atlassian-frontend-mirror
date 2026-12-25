import React from 'react';

import { render } from '@atlassian/testing-library/render';

import CardView from '../card-view';
import VRCardView from '../vr-card-view';
import VRTestWrapper from '../vr-test-wrapper';

jest.mock('../card-view', () => ({ __esModule: true, default: jest.fn(() => null) }));
jest.mock('../vr-test-wrapper', () => ({
	__esModule: true,
	default: jest.fn(({ children }) => children),
}));
jest.mock('../../../src/view/CardWithUrl/component-lazy', () => ({}));

it('passes viewport and padding controls to the VR wrapper', () => {
	const url = 'https://example.com';

	render(<VRCardView url={url} appearance="block" viewport="modal" framePadding />);

	expect(jest.mocked(VRTestWrapper).mock.calls[0]?.[0]).toMatchObject({
		viewport: 'modal',
		framePadding: true,
	});
	expect(jest.mocked(CardView).mock.calls[0]?.[0]).toEqual({ url, appearance: 'block' });
});
