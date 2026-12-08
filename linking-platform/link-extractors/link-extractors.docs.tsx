/**
 * Testing structured MCP docs for review — ignore this file.
 * Contact #dst-structured-content in Slack with questions.
 */

import type { StructuredContentSource } from '@atlassian/structured-docs-types/types';

import packageJson from './package.json';

const packagePath = __dirname;

const documentation: StructuredContentSource = {
	components: [
		{
			name: 'Link extractors',
			description:
				'Functions for extracting props and metadata from JSON-LD. Includes genericExtractPropsFromJSONLD for type-based extraction, plus extractors for common fields (title, preview, provider, dates, persons, Smart Link embed, etc.). Used by Smart Link components to turn resolver JSON-LD into UI props.',
			status: 'general-availability',
			import: {
				name: 'genericExtractPropsFromJSONLD',
				package: '@atlaskit/link-extractors/extract-name-from-json-ld',
				type: 'named',
				packagePath,
				packageJson,
			},
			usageGuidelines: [
				'Use when you need to parse JSON-LD from the Smart Link resolver (or other link metadata) into structured props for custom UI. Use Smart Link–specific extractors (extractSmartLinkTitle, extractSmartLinkEmbed, etc.) for Smart Link details.',
			],
			contentGuidelines: [],
			accessibilityGuidelines: [],
			keywords: ['link-extractors', 'json-ld', 'extract', 'smart link', 'metadata'],
			categories: ['linking'],
			examples: [],
		},
	],
	utilities: [
		{
			kind: 'function',
			name: 'extractSmartLinkAssetsDisplayName',
			import: {
				name: 'extractSmartLinkAssetsDisplayName',
				package: '@atlaskit/link-extractors/extract-smart-link-assets-display-name',
				type: 'named',
				packagePath,
				packageJson,
			},
			description:
				'Reads the user-facing `atlassian:displayName` of an Assets Smart Link (object type or schema) together with its original `name`. Returns `undefined` when `meta.resourceType` is not `objectType` or `schema`, or the response has no non-empty display name.',
			status: 'general-availability',
			signature:
				'(response?: SmartLinkResponse) => { displayName: string; name?: string } | undefined',
			parameters: [
				{
					name: 'response',
					type: 'SmartLinkResponse',
					description: 'The Smart Link resolver response for the link.',
					isOptional: true,
				},
			],
			returns: {
				type: '{ displayName: string; name?: string } | undefined',
				description:
					'The display name and original name, or `undefined` when the link is not an Assets link with a display name.',
			},
			usageGuidelines: [
				'Use to show the Assets display name in place of the original name for read-only UI. Use extractSmartLinkTitle for the Smart Link title, which already prefers the display name when the `assets_smart_link_fe_display_name` gate is on.',
			],
			keywords: ['link-extractors', 'smart link', 'assets', 'display name', 'title'],
			categories: ['linking'],
		},
	],
};

export default documentation;
