import type { ComponentMcpPayload } from '../../src/tools/get-all-components/types';
import type { HookMcpPayload } from '../../src/tools/get-atlaskit-hooks/types';
import type { UtilityMcpPayload } from '../../src/tools/get-atlaskit-utilities/types';

type ComponentSearchResult = Pick<
	ComponentMcpPayload,
	'name' | 'package' | 'examples' | 'props' | 'references'
>;
type SearchResult<T> = T extends unknown ? Omit<T, 'status' | 'examples'> : never;

// These records describe imaginary offerings, not ADS authoring guidance or catalog membership.
export const componentSearchResults: ComponentSearchResult[] = [
	{
		name: 'Beacon',
		package: '@fiction/sparrow',
		examples: ['<Beacon>orbitfixture</Beacon>'],
		props: [{ name: 'signal', type: 'string', description: 'A fictional signal.' }],
		references: { figmaUrl: 'https://www.figma.com/design/fictional-beacon' },
	},
	{
		name: 'Lantern',
		package: '@fiction/thrush',
		examples: ['<Lantern />'],
		props: [],
	},
	{
		name: 'Harbor',
		package: '@fiction/pier',
		examples: ['<Harbor />'],
		props: [{ name: 'berth', type: 'number' }],
	},
];

export const fallbackComponentSearchResults: (ComponentSearchResult &
	Pick<ComponentMcpPayload, 'description'>)[] = [
	{
		name: 'Beacon',
		package: '@fiction/sparrow',
		description: 'Quasar checkpoint.',
		examples: ['<Beacon>orbitfixture</Beacon>'],
		props: [{ name: 'signal', type: 'string', description: 'A fictional signal.' }],
		references: { figmaUrl: 'https://www.figma.com/design/fictional-beacon' },
	},
	{
		name: 'Lantern',
		package: '@fiction/thrush',
		description: 'Quasar checkpoint.',
		examples: ['<Lantern />'],
		props: [],
	},
	{
		name: 'Harbor',
		package: '@fiction/pier',
		description: 'Nautical checkpoint.',
		examples: ['<Harbor />'],
		props: [{ name: 'berth', type: 'number' }],
	},
];

export const fictionalComponents: ComponentMcpPayload[] = [
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	{
		...fallbackComponentSearchResults[0],
		status: 'general-availability',
		category: 'luminous',
		keywords: ['commonfixture', 'beaconkey', 'primarysignal', 'northstar'],
		usageGuidelines: ['orbitcue'],
		contentGuidelines: ['lyriccue'],
		accessibilityGuidelines: ['tactilecue'],
	},
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	{
		...fallbackComponentSearchResults[1],
		status: 'early-access',
		category: 'luminary',
		keywords: ['commonfixture', 'northstar southstar'],
	},
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	{
		...fallbackComponentSearchResults[2],
		status: 'internal',
		category: 'maritime',
		keywords: ['commonfixture', 'harborkey', 'southstar'],
	},
];

export const hookSearchResults: SearchResult<HookMcpPayload>[] = [
	{
		name: 'useBeacon',
		package: '@fiction/sparrow',
		description: 'Quasar checkpoint.',
		usageGuidelines: ['orbitcue'],
		keywords: ['commonfixture', 'beaconkey', 'primarysignal', 'northstar'],
		category: 'luminous',
		parameters: [{ name: 'signal', type: 'string', description: 'A fictional signal.' }],
		returns: { type: 'number', description: 'The imaginary orbit.' },
	},
	{
		name: 'useLantern',
		package: '@fiction/thrush',
		description: 'Quasar checkpoint.',
		usageGuidelines: [],
		keywords: ['commonfixture', 'northstar southstar'],
		category: 'luminary',
		parameters: [],
		returns: { type: 'boolean' },
	},
	{
		name: 'useHarbor',
		package: '@fiction/pier',
		description: 'Nautical checkpoint.',
		usageGuidelines: [],
		keywords: ['commonfixture', 'harborkey', 'southstar'],
		category: 'maritime',
		parameters: [],
		returns: { type: 'string' },
	},
];

export const fictionalHooks: HookMcpPayload[] = hookSearchResults.map<HookMcpPayload>((record) => ({
	...record,
	status: 'internal',
	examples: ['Fictional example omitted from search and inventory responses.'],
}));

export const utilitySearchResults: SearchResult<UtilityMcpPayload>[] = [
	{
		name: 'beaconSignal',
		package: '@fiction/sparrow',
		description: 'Quasar checkpoint.',
		usageGuidelines: ['orbitcue'],
		keywords: ['commonfixture', 'beaconkey', 'primarysignal', 'northstar'],
		category: 'luminous',
		kind: 'function' as const,
		signature: '(signal: string) => number',
	},
	{
		name: 'lanternSignal',
		package: '@fiction/thrush',
		description: 'Quasar checkpoint.',
		usageGuidelines: [],
		keywords: ['commonfixture', 'northstar southstar'],
		category: 'luminary',
		kind: 'constant' as const,
	},
	{
		name: 'harborSignal',
		package: '@fiction/pier',
		description: 'Nautical checkpoint.',
		usageGuidelines: [],
		keywords: ['commonfixture', 'harborkey', 'southstar'],
		category: 'maritime',
		kind: 'type' as const,
	},
];

export const fictionalUtilities: UtilityMcpPayload[] = utilitySearchResults.map<UtilityMcpPayload>(
	(record) => ({
		...record,
		status: 'internal',
		examples: ['Fictional example omitted from search and inventory responses.'],
	}),
);

export const jsonResponse = (
	payload: unknown,
	pretty = false,
): {
	content: { type: string; text: string }[];
} => ({ content: [{ type: 'text', text: JSON.stringify(payload, null, pretty ? 2 : undefined) }] });
