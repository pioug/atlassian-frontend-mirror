import { getPixelRatio } from '../../../api/getPixelRatio';

describe('getPixelRatio', () => {
	const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

	const setDevicePixelRatio = (value: number | undefined) => {
		Object.defineProperty(window, 'devicePixelRatio', {
			configurable: true,
			writable: true,
			value,
		});
	};

	afterEach(() => {
		jest.restoreAllMocks();
		if (originalDescriptor) {
			Object.defineProperty(window, 'devicePixelRatio', originalDescriptor);
		} else {
			delete (window as { devicePixelRatio?: number }).devicePixelRatio;
		}
	});

	it('returns the device pixel ratio of a standard display', () => {
		setDevicePixelRatio(1);

		expect(getPixelRatio()).toBe(1);
	});

	it('returns the device pixel ratio of a retina display', () => {
		setDevicePixelRatio(2);

		expect(getPixelRatio()).toBe(2);
	});

	it('returns fractional device pixel ratios unchanged', () => {
		setDevicePixelRatio(1.5);

		expect(getPixelRatio()).toBe(1.5);
	});

	it('reads the current value on each call rather than caching it', () => {
		setDevicePixelRatio(1);
		expect(getPixelRatio()).toBe(1);

		setDevicePixelRatio(3);
		expect(getPixelRatio()).toBe(3);
	});

	it('returns 0 when there is no window (e.g. server side rendering)', () => {
		setDevicePixelRatio(2);
		jest.spyOn(globalThis, 'window', 'get').mockReturnValue(undefined as never);

		expect(getPixelRatio()).toBe(0);
	});
});
