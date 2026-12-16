export const instructions = `
Start with the ADS catalog for standard UI. Use \`ads_plan\` when a task needs more than one of components, design tokens, or icons. For one category, use its search tool. Inspect the code API and the linked canonical Figma source when mapping a design to component props.
If ADS has no suitable match or the request names a non-ADS package, use the relevant \`atlaskit_*\` component, hook, or utility search. Internal \`@atlassian/*\` packages require Atlassian access.
Use \`ads_get_guidelines\` for foundations and UX writing, \`ads_get_a11y_guidelines\` for an accessibility pattern, and \`ads_get_lint_rules\` for the meaning of an ADS ESLint rule. Pair these with Context Engine for Atlassian-wide content or accessibility standards when available.
Use \`ads_migration_guides\` for a known ADS API migration. Use \`ads_i18n_conversion_guide\` to replace hardcoded UI strings and Context Engine \`get_i18n_docs\` for Atlassian-wide i18n standards.
For deeper reference, see https://atlassian.design/llms.txt and https://atlassian.design/llms-a11y.txt.
`;
