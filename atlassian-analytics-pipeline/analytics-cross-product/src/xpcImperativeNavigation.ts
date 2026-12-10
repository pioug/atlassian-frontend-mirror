import type { XpcFinalSinkHandoff } from './xpcFinalSinkDepartureCapture';
import { type CompatibleXpis, XpcNavigationObservation } from './xpcNavigationObservation';

export type XpcImperativeNavigationRegistration = {
	baseUrl: string;
	isActive?: () => boolean;
	isMutationEnabled?: () => boolean;
	observeHandoff: (handoff: XpcFinalSinkHandoff) => void;
	parseCompatibleXpis?: (encodedValue: string) => CompatibleXpis | null;
	resolve: (url: string) => { outcome: 'cross' | 'excluded' | 'same' | 'unknown' };
	transform: (url: string) => string;
};

let registrations: XpcImperativeNavigationRegistration[] = [];
const pendingWindowOpenHandoffs = new Set<{
	resolution: NonNullable<ReturnType<typeof resolveUrl>>;
}>();

export const registerXpcImperativeNavigation = (
	registration: XpcImperativeNavigationRegistration,
): (() => void) => {
	registrations = [...registrations, registration];
	return () => {
		registrations = registrations.filter((candidate) => candidate !== registration);
		for (const pending of pendingWindowOpenHandoffs) {
			if (pending.resolution.registration === registration) {
				pendingWindowOpenHandoffs.delete(pending);
			}
		}
	};
};

const getActiveRegistration = (): XpcImperativeNavigationRegistration | undefined =>
	registrations[registrations.length - 1];

const isMutationEnabled = (registration: XpcImperativeNavigationRegistration): boolean => {
	try {
		return registration.isMutationEnabled?.() === true;
	} catch {
		return false;
	}
};

const resolveUrl = (
	url: unknown,
):
	| {
			navigationUrl: string | URL;
			originalAbsoluteUrl: string;
			provenance?: 'automaticXpis' | 'preservedXpis';
			registration: XpcImperativeNavigationRegistration;
			reportUrl: string;
	  }
	| undefined => {
	if (typeof url !== 'string' && !(url instanceof URL)) {
		return;
	}

	const registration = getActiveRegistration();
	if (!registration) {
		return;
	}

	try {
		if (registration.isActive?.() === false) {
			return;
		}

		const originalUrl = typeof url === 'string' ? url : url.href;
		const parsed = new URL(originalUrl, registration.baseUrl);
		const destination = registration.resolve(parsed.href);
		const createPassThroughResolution = () => ({
			navigationUrl: url,
			originalAbsoluteUrl: parsed.href,
			registration,
			reportUrl: originalUrl,
		});

		if (destination.outcome !== 'cross') {
			return createPassThroughResolution();
		}

		const parseCompatibleXpis =
			registration.parseCompatibleXpis ?? XpcNavigationObservation.parseCompatibleXpis;
		const xpis = XpcNavigationObservation.inspectXpis({
			baseUrl: registration.baseUrl,
			parseCompatibleValue: parseCompatibleXpis,
			url: originalUrl,
		});
		if (xpis.kind === 'compatible') {
			return {
				...createPassThroughResolution(),
				provenance: 'preservedXpis',
			};
		}
		if (xpis.kind === 'present') {
			return createPassThroughResolution();
		}

		if (!isMutationEnabled(registration)) {
			return createPassThroughResolution();
		}

		try {
			const transformed = registration.transform(originalUrl);
			const transformedXpis = XpcNavigationObservation.inspectXpis({
				baseUrl: registration.baseUrl,
				parseCompatibleValue: parseCompatibleXpis,
				url: transformed,
			});
			if (transformedXpis.kind !== 'compatible') {
				return createPassThroughResolution();
			}

			return {
				navigationUrl:
					url instanceof URL ? new URL(transformed, registration.baseUrl) : transformed,
				originalAbsoluteUrl: parsed.href,
				provenance: 'automaticXpis',
				registration,
				reportUrl: transformed,
			};
		} catch {
			return createPassThroughResolution();
		}
	} catch {
		return;
	}
};

const reportHandoff = (
	resolution: NonNullable<ReturnType<typeof resolveUrl>>,
	handoffOutcome: XpcFinalSinkHandoff['handoffOutcome'],
): void => {
	try {
		resolution.registration.observeHandoff({
			handoffOutcome,
			provenance: resolution.provenance,
			url: resolution.reportUrl,
		});
	} catch {
		// Observation must never affect the navigation.
	}
};

const reportAmbiguousWindowOpen = (
	resolution: NonNullable<ReturnType<typeof resolveUrl>>,
): void => {
	const pending = { resolution };
	pendingWindowOpenHandoffs.add(pending);
	queueMicrotask(() => {
		if (pendingWindowOpenHandoffs.delete(pending)) {
			reportHandoff(resolution, 'unknown');
		}
	});
};

const supersedeMatchingWindowOpen = (
	resolution: NonNullable<ReturnType<typeof resolveUrl>>,
): void => {
	for (const pending of pendingWindowOpenHandoffs) {
		if (
			pending.resolution.registration === resolution.registration &&
			pending.resolution.originalAbsoluteUrl === resolution.originalAbsoluteUrl
		) {
			pendingWindowOpenHandoffs.delete(pending);
			return;
		}
	}
};

export const xpcWindowOpen = (
	windowObject: Window,
	...args: Parameters<Window['open']>
): ReturnType<Window['open']> => {
	const resolution = resolveUrl(args[0]);
	const callArgs = resolution ? [resolution.navigationUrl, ...args.slice(1)] : args;
	const result = Reflect.apply(windowObject.open, windowObject, callArgs) as ReturnType<
		Window['open']
	>;
	if (resolution) {
		if (result === null) {
			reportAmbiguousWindowOpen(resolution);
		} else {
			reportHandoff(resolution, 'accepted');
		}
	}
	return result;
};

const callLocationMethod = (
	locationObject: Location,
	method: 'assign' | 'replace',
	url: string | URL,
): void => {
	const resolution = resolveUrl(url);
	Reflect.apply(locationObject[method], locationObject, [resolution?.navigationUrl ?? url]);
	if (resolution) {
		supersedeMatchingWindowOpen(resolution);
		reportHandoff(resolution, 'unknown');
	}
};

export const xpcLocationAssign = (locationObject: Location, url: string | URL): void =>
	callLocationMethod(locationObject, 'assign', url);

export const xpcLocationReplace = (locationObject: Location, url: string | URL): void =>
	callLocationMethod(locationObject, 'replace', url);

const assignLocationProperty = <T extends string | URL>(
	target: Location | Window,
	property: 'href' | 'location',
	url: T,
): T => {
	const resolution = resolveUrl(url);
	if (!Reflect.set(target, property, resolution?.navigationUrl ?? url)) {
		throw new TypeError(`Unable to assign ${property}`);
	}
	if (resolution) {
		supersedeMatchingWindowOpen(resolution);
		reportHandoff(resolution, 'unknown');
	}
	return url;
};

export const xpcLocationHrefAssign = <T extends string | URL>(
	locationObject: Location,
	url: T,
): T => assignLocationProperty(locationObject, 'href', url);

export const xpcWindowLocationAssign = <T extends string | URL>(windowObject: Window, url: T): T =>
	assignLocationProperty(windowObject, 'location', url);
