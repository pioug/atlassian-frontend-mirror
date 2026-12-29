/**
 * Structured MCP docs for `@atlaskit/analytics-listeners`.
 */

import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	package: {
		package: '@atlaskit/analytics-listeners',
		packagePath,
		packageJson,
		overview:
			'Fabric analytics listeners to be used by the products. It provides a set of pre-configured listeners for various Atlassian components and services, forwarding events to the Atlassian analytics web client.',
	},
	components: [
		{
			name: 'FabricAnalyticsListeners',
			description:
				'A container component that mounts a set of pre-configured analytics listeners for common Atlassian channels (elements, editor, navigation, etc.).',
			status: 'general-availability',
			import: {
				name: 'FabricAnalyticsListeners',
				package: '@atlaskit/analytics-listeners/FabricAnalyticsListeners',
				type: 'default',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Wrap the application subtree that emits events on the supported channels.',
				'Pass the host’s `AnalyticsWebClient` as `client` to forward events from the channels that are enabled.',
				'Use `excludedChannels` to skip channels the host already handles or does not collect. Use `logLevel` to change listener diagnostics without changing which channels send events.',
			],
			keywords: ['analytics', 'listeners', 'fabric', 'atlassian'],
			categories: ['analytics'],
			examples: [
				{
					name: 'Fabric listener example',
					description: 'Basic usage of FabricAnalyticsListeners with a client.',
					source: `${packagePath}/examples/00-fabric-listener-example.tsx`,
				},
				{
					name: 'Excluding listeners',
					description: 'How to exclude specific channels from being listened to.',
					source: `${packagePath}/examples/01-excluding-listener.tsx`,
				},
				{
					name: 'Logging levels',
					description: 'How to configure the logging level for the listeners.',
					source: `${packagePath}/examples/02-logging-levels.tsx`,
				},
			],
		},
	],
};

export default documentation;
