import { DisconnectReason } from '@atlaskit/editor-common/collab';

import { disconnectedReasonMapper } from '../../disconnected-reason-mapper';

describe('disconnectedReasonMapper', () => {
	it('maps socket disconnect reasons to the corresponding collaboration reasons', () => {
		const reasons = [
			'io client disconnect',
			'io server disconnect',
			'transport close',
			'transport error',
			'ping timeout',
		];

		expect(reasons.map(disconnectedReasonMapper)).toEqual([
			DisconnectReason.CLIENT_DISCONNECT,
			DisconnectReason.SERVER_DISCONNECT,
			DisconnectReason.SOCKET_CLOSED,
			DisconnectReason.SOCKET_ERROR,
			DisconnectReason.SOCKET_TIMEOUT,
		]);
	});

	it('returns the unknown disconnect reason for an unrecognized transport message', () => {
		expect(disconnectedReasonMapper('new transport reason')).toBe(
			DisconnectReason.UNKNOWN_DISCONNECT,
		);
	});
});
