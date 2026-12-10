import type { XpcDestinationResolution } from './xpcDestinationResolver';

export const XPC_COMPATIBLE_FIELD_PATTERN: RegExp = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

const automaticBridges = {
	'admin:admin': 'autoXpc:admin:admin',
	'confluence:content-page': 'autoXpc:confluence:content-page',
	'home:home': 'autoXpc:home:home',
	'jira:issue-view': 'autoXpc:jira:issue-view',
	'jira:jira-product': 'autoXpc:jira:jira-product',
} as const;

export type XpcAutomaticBridge = (typeof automaticBridges)[keyof typeof automaticBridges];

const registeredAutomaticBridges = new Set<string>(Object.values(automaticBridges));

const resolveAutomaticBridge = (
	destination: XpcDestinationResolution,
): XpcAutomaticBridge | undefined => {
	if (destination.outcome !== 'cross' || !destination.routeFamily) {
		return;
	}

	const key = `${destination.destinationProduct}:${destination.routeFamily}`;
	return automaticBridges[key as keyof typeof automaticBridges];
};

const isCompatibleBridge = (bridge: string): boolean =>
	XPC_COMPATIBLE_FIELD_PATTERN.test(bridge) || registeredAutomaticBridges.has(bridge);

export class XpcBridgeRegistry {
	static isCompatibleBridge: (bridge: string) => boolean = isCompatibleBridge;
	static resolveAutomaticBridge: (
		destination: XpcDestinationResolution,
	) => XpcAutomaticBridge | undefined = resolveAutomaticBridge;
}
