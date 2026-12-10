import { XpcBridgeRegistry } from '../src/xpcBridgeRegistry';
import { XpcDestinationResolver } from '../src/xpcDestinationResolver';

type KnownCrossDestination = Extract<
	Parameters<typeof XpcBridgeRegistry.resolveAutomaticBridge>[0],
	{ outcome: 'cross' }
>;

const knownDestination = (product: string, routeFamily?: string): KnownCrossDestination => ({
	classificationMethod: 'sharedUrlClassifier',
	confidence: 'exact',
	destinationProduct: XpcDestinationResolver.createProductId(product),
	matcherId: XpcDestinationResolver.createMatcherId('test-destination'),
	outcome: 'cross',
	reason: 'differentKnownProduct',
	...(routeFamily ? { routeFamily: XpcDestinationResolver.createRouteFamily(routeFamily) } : {}),
	taxonomyVersion: 2,
});

describe('XpcBridgeRegistry', () => {
	it.each([
		['confluence', 'content-page', 'autoXpc:confluence:content-page'],
		['jira', 'issue-view', 'autoXpc:jira:issue-view'],
		['jira', 'jira-product', 'autoXpc:jira:jira-product'],
		['home', 'home', 'autoXpc:home:home'],
		['admin', 'admin', 'autoXpc:admin:admin'],
	])('resolves the registered %s %s bridge', (product, routeFamily, bridge) => {
		expect(XpcBridgeRegistry.resolveAutomaticBridge(knownDestination(product, routeFamily))).toBe(
			bridge,
		);
	});

	it('does not construct a bridge for an unregistered route', () => {
		expect(
			XpcBridgeRegistry.resolveAutomaticBridge(
				knownDestination('confluence', 'unregistered-route'),
			),
		).toBeUndefined();
		expect(
			XpcBridgeRegistry.resolveAutomaticBridge(knownDestination('confluence')),
		).toBeUndefined();
	});

	it('does not construct a bridge for a registered route with a non-cross outcome', () => {
		expect(
			XpcBridgeRegistry.resolveAutomaticBridge({
				...knownDestination('confluence', 'content-page'),
				outcome: 'same',
				reason: 'sameKnownProduct',
			}),
		).toBeUndefined();
	});

	it('accepts registered automatic and existing owned bridges only', () => {
		expect(XpcBridgeRegistry.isCompatibleBridge('autoXpc:confluence:content-page')).toBe(true);
		expect(XpcBridgeRegistry.isCompatibleBridge('rovo-chat.sidebar')).toBe(true);
		expect(XpcBridgeRegistry.isCompatibleBridge('autoXpc:unknown:invented')).toBe(false);
	});
});
