import {
	getForgeBodiedExtensionHandoffMode,
	FORGE_BODIED_EXTENSION_BRIDGE_READY_KEYS,
} from '../../../../react/nodes/forgeBodiedExtensionHandoffConfig';

const auraKey = Array.from(FORGE_BODIED_EXTENSION_BRIDGE_READY_KEYS)[0];
const options = {
	extensionType: 'com.atlassian.ecosystem',
	extensionKey: 'scroll-ignore',
	localId: 'macro',
	isInline: () => false,
};

it('uses bridge readiness for Aura only', () => {
	// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
	expect(getForgeBodiedExtensionHandoffMode({ ...options, extensionKey: auraKey })).toBe(
		'release-on-bridge-ready',
	);
	expect(getForgeBodiedExtensionHandoffMode(options)).toBeUndefined();
});

it('preserves Aura policy when a host also selects the instance', () => {
	expect(
		getForgeBodiedExtensionHandoffMode({
			...options,
			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			extensionKey: auraKey,
			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			preserveUntilReadyInstances: new Map([['macro', auraKey]]),
		}),
	).toBe('release-on-bridge-ready');
});

it.each([{ localId: undefined }, { localId: 'different' }, { extensionKey: 'different' }])(
	'declines instances that do not match the selected identity %j',
	(change) => {
		expect(
			getForgeBodiedExtensionHandoffMode({
				...options,
				preserveUntilReadyInstances: new Map([['macro', 'scroll-ignore']]),
				...change,
			}),
		).toBeUndefined();
	},
);

it.each([{ localId: undefined }, { extensionType: 'com.atlassian.confluence.macro.core' }, {}])(
	'does not evaluate inline layout for an unrelated instance %j',
	(change) => {
		const isInline = jest.fn(() => false);
		expect(getForgeBodiedExtensionHandoffMode({ ...options, ...change, isInline })).toBeUndefined();
		expect(isInline).not.toHaveBeenCalled();
	},
);

it('checks inline layout for Aura', () => {
	const isInline = jest.fn(() => false);
	// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
	expect(getForgeBodiedExtensionHandoffMode({ ...options, extensionKey: auraKey, isInline })).toBe(
		'release-on-bridge-ready',
	);
	expect(isInline).toHaveBeenCalledTimes(1);
});

it('uses the selected release policy without re-evaluating host eligibility', () => {
	const isInline = jest.fn(() => true);
	expect(
		getForgeBodiedExtensionHandoffMode({
			...options,
			extensionType: 'com.atlassian.confluence.macro.core',
			isInline,
			preserveUntilReadyInstances: new Map([['macro', 'scroll-ignore']]),
		}),
	).toBe('preserve-until-ready');
	expect(isInline).not.toHaveBeenCalled();
});

it.each([{ extensionType: 'com.atlassian.confluence.macro.core' }, { isInline: () => true }])(
	'preserves Aura eligibility checks %j',
	(change) => {
		expect(
			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			getForgeBodiedExtensionHandoffMode({ ...options, extensionKey: auraKey, ...change }),
		).toBeUndefined();
	},
);
