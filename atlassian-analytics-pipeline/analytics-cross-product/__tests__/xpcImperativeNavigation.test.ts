import {
	registerXpcImperativeNavigation,
	xpcLocationAssign,
	xpcLocationHrefAssign,
	xpcLocationReplace,
	xpcWindowLocationAssign,
	xpcWindowOpen,
} from '../src/xpcImperativeNavigation';

const createCompatibleXpis = (id = 'interaction-session-id') =>
	btoa(JSON.stringify({ bridge: 'studio', id, source: 'studio' }));

const appendCompatibleXpis = (url: string, id?: string) =>
	`${url}${url.includes('?') ? '&' : '?'}xpis=${encodeURIComponent(createCompatibleXpis(id))}`;

const createRegistration = (overrides = {}) => {
	const observeHandoff = jest.fn();
	const unregister = registerXpcImperativeNavigation({
		baseUrl: 'https://studio.atlassian.com/',
		isMutationEnabled: () => true,
		observeHandoff,
		resolve: () => ({ outcome: 'cross' as const }),
		transform: (url) => appendCompatibleXpis(url),
		...overrides,
	});
	return { observeHandoff, unregister };
};

const compatibleXpis = createCompatibleXpis();

describe('XPC imperative navigation', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('passes all navigation helpers through unchanged without an active registration', () => {
		const open = jest.fn(() => ({ closed: false }));
		const assign = jest.fn();
		const replace = jest.fn();
		const windowObject = { open } as unknown as Window;
		const locationObject = { assign, href: '', replace } as unknown as Location;
		const url = new URL('https://jira.atlassian.com/browse/ABC-1');

		xpcWindowOpen(windowObject, url, '_blank');
		xpcLocationAssign(locationObject, url);
		xpcLocationReplace(locationObject, url);
		expect(xpcLocationHrefAssign(locationObject, url)).toBe(url);
		expect(xpcWindowLocationAssign(windowObject, url)).toBe(url);

		expect(open).toHaveBeenCalledWith(url, '_blank');
		expect(assign).toHaveBeenCalledWith(url);
		expect(replace).toHaveBeenCalledWith(url);
		expect(locationObject.href).toBe(url);
		expect(windowObject.location).toBe(url);
	});

	it('preserves window.open arguments and reports only an accepted handoff', () => {
		const { observeHandoff, unregister } = createRegistration();
		const open = jest.fn(() => ({ closed: false }));
		const windowObject = { open } as unknown as Window;

		const result = xpcWindowOpen(windowObject, 'https://jira.atlassian.com/browse/ABC-1', '_blank');

		expect(result).toEqual({ closed: false });
		expect(open).toHaveBeenCalledWith(
			appendCompatibleXpis('https://jira.atlassian.com/browse/ABC-1'),
			'_blank',
		);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'accepted',
			provenance: 'automaticXpis',
			url: appendCompatibleXpis('https://jira.atlassian.com/browse/ABC-1'),
		});
		unregister();
	});

	it('tags location.replace destinations and reports the handoff', () => {
		const { observeHandoff, unregister } = createRegistration();
		const replace = jest.fn();
		const locationObject = { replace } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationReplace(locationObject, url);

		expect(replace).toHaveBeenCalledWith(appendCompatibleXpis(url));
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: 'automaticXpis',
			url: appendCompatibleXpis(url),
		});
		unregister();
	});

	it('reports a null window.open result as an ambiguous handoff', async () => {
		const { observeHandoff, unregister } = createRegistration();
		const windowObject = { open: jest.fn(() => null) } as unknown as Window;

		xpcWindowOpen(windowObject, 'https://jira.atlassian.com');
		await Promise.resolve();

		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: 'automaticXpis',
			url: appendCompatibleXpis('https://jira.atlassian.com'),
		});
		unregister();
	});

	it('reports only the successful same-tab fallback when a popup is blocked', async () => {
		let transformCount = 0;
		const transformedUrls: string[] = [];
		const { observeHandoff, unregister } = createRegistration({
			transform: (url: string) => {
				const transformed = appendCompatibleXpis(url, `interaction-session-id-${++transformCount}`);
				transformedUrls.push(transformed);
				return transformed;
			},
		});
		const windowObject = { open: jest.fn(() => null) } as unknown as Window;
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcWindowOpen(windowObject, url, '_blank');
		xpcLocationAssign(locationObject, url);
		await Promise.resolve();

		expect(assign).toHaveBeenCalledWith(transformedUrls[1]);
		expect(observeHandoff).toHaveBeenCalledTimes(1);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: 'automaticXpis',
			url: transformedUrls[1],
		});
		unregister();
	});

	it('deduplicates a blocked-popup fallback while observing without mutation', async () => {
		const { observeHandoff, unregister } = createRegistration({
			isMutationEnabled: () => false,
		});
		const windowObject = { open: jest.fn(() => null) } as unknown as Window;
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcWindowOpen(windowObject, url, '_blank');
		xpcLocationAssign(locationObject, url);
		await Promise.resolve();

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledTimes(1);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('preserves assignment results while tagging href and window.location', () => {
		const { observeHandoff, unregister } = createRegistration();
		const locationObject = { href: '' } as unknown as Location;
		const windowObject = { location: locationObject } as unknown as Window;
		const href = 'https://jira.atlassian.com/browse/ABC-1';
		const windowLocation = 'https://confluence.atlassian.com/wiki/spaces/ABC';

		expect(xpcLocationHrefAssign(locationObject, href)).toBe(href);
		expect(xpcWindowLocationAssign(windowObject, windowLocation)).toBe(windowLocation);

		expect(locationObject.href).toBe(appendCompatibleXpis(href));
		expect(windowObject.location).toBe(appendCompatibleXpis(windowLocation));
		expect(observeHandoff).toHaveBeenCalledTimes(2);
		unregister();
	});

	it('preserves existing XPIS byte-for-byte', () => {
		const { observeHandoff, unregister } = createRegistration();
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = `https://jira.atlassian.com/?xpis=${encodeURIComponent(
			compatibleXpis,
		)}&next=%2Ffoo`;

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: 'preservedXpis',
			url,
		});
		unregister();
	});

	it('uses the registered parser for preserved and automatic XPIS', () => {
		const parseCompatibleXpis = jest.fn((encodedValue: string) =>
			encodedValue === 'custom' ? { interactionSessionId: 'custom-session', version: 1 } : null,
		);
		const { observeHandoff, unregister } = createRegistration({
			parseCompatibleXpis,
			transform: (url: string) => `${url}?xpis=custom`,
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const existingUrl = 'https://jira.atlassian.com/?xpis=custom';
		const untaggedUrl = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, existingUrl);
		xpcLocationAssign(locationObject, untaggedUrl);

		expect(assign).toHaveBeenNthCalledWith(1, existingUrl);
		expect(assign).toHaveBeenNthCalledWith(2, `${untaggedUrl}?xpis=custom`);
		expect(observeHandoff).toHaveBeenNthCalledWith(1, {
			handoffOutcome: 'unknown',
			provenance: 'preservedXpis',
			url: existingUrl,
		});
		expect(observeHandoff).toHaveBeenNthCalledWith(2, {
			handoffOutcome: 'unknown',
			provenance: 'automaticXpis',
			url: `${untaggedUrl}?xpis=custom`,
		});
		expect(parseCompatibleXpis).toHaveBeenCalledTimes(2);
		unregister();
	});

	it('continues observation when the registered parser throws', () => {
		const { observeHandoff, unregister } = createRegistration({
			parseCompatibleXpis: () => {
				throw new Error('parser unavailable');
			},
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/?xpis=custom';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('preserves invalid or duplicate XPIS without compatible attribution', () => {
		const { observeHandoff, unregister } = createRegistration();
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/?xpis=bad&xpis=bad';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it.each(['same', 'excluded', 'unknown'] as const)(
		'does not attribute existing XPIS for a destination with a %s outcome',
		(outcome) => {
			const { observeHandoff, unregister } = createRegistration({
				resolve: () => ({ outcome }),
			});
			const assign = jest.fn();
			const locationObject = { assign } as unknown as Location;
			const url = 'https://studio.atlassian.com/?xpis=existing';

			xpcLocationAssign(locationObject, url);

			expect(assign).toHaveBeenCalledWith(url);
			expect(observeHandoff).toHaveBeenCalledWith({
				handoffOutcome: 'unknown',
				provenance: undefined,
				url,
			});
			unregister();
		},
	);

	it('preserves URL objects while tagging and observing them', () => {
		const { observeHandoff, unregister } = createRegistration();
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = new URL('https://jira.atlassian.com/browse/ABC-1');

		xpcLocationAssign(locationObject, url);

		const assignedUrl = assign.mock.calls[0][0] as URL;
		expect(assignedUrl).toBeInstanceOf(URL);
		expect(assignedUrl.href).toBe(appendCompatibleXpis(url.href));
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: 'automaticXpis',
			url: appendCompatibleXpis(url.href),
		});
		unregister();
	});

	it('observes without mutating when the mutation gate is disabled', () => {
		const { observeHandoff, unregister } = createRegistration({
			isMutationEnabled: () => false,
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('observes without mutating when no mutation gate is registered', () => {
		const { observeHandoff, unregister } = createRegistration({
			isMutationEnabled: undefined,
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('observes without mutating when the mutation gate check fails', () => {
		const { observeHandoff, unregister } = createRegistration({
			isMutationEnabled: () => {
				throw new Error('gate unavailable');
			},
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('is a native pass-through while both observation and mutation are inactive', () => {
		const resolve = jest.fn(() => ({ outcome: 'cross' as const }));
		const transform = jest.fn((url: string) => `${url}?xpis=automatic`);
		const { observeHandoff, unregister } = createRegistration({
			isActive: () => false,
			resolve,
			transform,
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(resolve).not.toHaveBeenCalled();
		expect(transform).not.toHaveBeenCalled();
		expect(observeHandoff).not.toHaveBeenCalled();
		unregister();
	});

	it('passes navigation through when the active-state check fails', () => {
		const { observeHandoff, unregister } = createRegistration({
			isActive: () => {
				throw new Error('gate unavailable');
			},
		});
		const open = jest.fn(() => ({ closed: false }));
		const windowObject = { open } as unknown as Window;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		expect(xpcWindowOpen(windowObject, url, '_blank')).toEqual({ closed: false });

		expect(open).toHaveBeenCalledWith(url, '_blank');
		expect(observeHandoff).not.toHaveBeenCalled();
		unregister();
	});

	it('observes without mutating when URL transformation fails', () => {
		const { observeHandoff, unregister } = createRegistration({
			transform: () => {
				throw new Error('transform failed');
			},
		});
		const open = jest.fn(() => ({ closed: false }));
		const windowObject = { open } as unknown as Window;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcWindowOpen(windowObject, url, '_blank');

		expect(open).toHaveBeenCalledWith(url, '_blank');
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'accepted',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('observes without mutating when URL transformation emits incompatible XPIS', () => {
		const { observeHandoff, unregister } = createRegistration({
			transform: (url: string) => `${url}?xpis=opaque`,
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = 'https://jira.atlassian.com/browse/ABC-1';

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('observes without mutating when a transformed URL object cannot be constructed', () => {
		const { observeHandoff, unregister } = createRegistration({
			transform: () => 'http://[',
		});
		const assign = jest.fn();
		const locationObject = { assign } as unknown as Location;
		const url = new URL('https://jira.atlassian.com/browse/ABC-1');

		xpcLocationAssign(locationObject, url);

		expect(assign).toHaveBeenCalledWith(url);
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'unknown',
			provenance: undefined,
			url: url.href,
		});
		unregister();
	});

	it('observes unknown destinations without mutating them', () => {
		const { observeHandoff, unregister } = createRegistration({
			resolve: () => ({ outcome: 'unknown' as const }),
		});
		const open = jest.fn(() => ({ closed: false }));
		const windowObject = { open } as unknown as Window;
		const url = 'https://unclassified.example.com/path?private=value#section';

		xpcWindowOpen(windowObject, url, '_blank');

		expect(open).toHaveBeenCalledWith(url, '_blank');
		expect(observeHandoff).toHaveBeenCalledWith({
			handoffOutcome: 'accepted',
			provenance: undefined,
			url,
		});
		unregister();
	});

	it('preserves native failures and does not report a handoff that did not occur', () => {
		const { observeHandoff, unregister } = createRegistration();
		const nativeError = new Error('navigation rejected');
		const windowObject = {
			open: jest.fn(() => {
				throw nativeError;
			}),
		} as unknown as Window;

		expect(() => xpcWindowOpen(windowObject, 'https://jira.atlassian.com/browse/ABC-1')).toThrow(
			nativeError,
		);
		expect(observeHandoff).not.toHaveBeenCalled();
		unregister();
	});
});
