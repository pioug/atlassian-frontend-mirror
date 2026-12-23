# no-export-object-bag

Disallow bundling multiple runtime exports into wrapper objects, static property attachments,
static-only utility classes, or runtime namespaces as a workaround for
`@atlaskit/platform/one-value-export-per-file`.
https://hello.atlassian.net/wiki/spaces/DevInfra/pages/6809881812/One+Export+Per+File

## What it catches

1. **Local function/class/HOC/hook bags:** Exported object literals that reference two or more
   locally declared functions, classes, or HOC/store/context factory calls (including nested
   objects, arrays, and local `const` sub-object references), or any React hook (`use[A-Z]*`).
2. **Relative-import object barrels:** Exported object literals with two or more properties where
   every property value is a bare identifier imported from `./` or `../` and at least one imported
   identifier is not `UPPER_SNAKE_CASE`.
3. **`Object.assign` and post-declaration static property attachments:**
   `Object.assign(target, { ... })` exports and top-level `ExportedName.prop = value` statements
   that attach runtime members outside benign React/loader metadata (`displayName`,
   `whyDidYouRender`, `preload`, etc.) and PascalCase compound components.
4. **Future evasion guards:** Static-only utility classes
   (`export class Utils { static a() {} static b() {} }`), runtime `export namespace` declarations,
   and IIFEs returning an object bag.

## Options

All options are optional:

```typescript
{
	// Allow PascalCase React compound components (`Object.assign(Card, { Header })` and `Card.Header = Header`).
	allowCompoundComponents: true,
	// Allow all-PascalCase compound component namespaces (`export const Dialog = { Root, Close }`).
	allowCompoundComponentNamespaces: true,
	// Allow react-sweet-state `actions` objects.
	allowSweetStateActions: true,
	// Allow exported objects containing a `graphql` tagged template alongside multiple local helpers.
	allowRelayOperationBundles: false,
	// Also flag exported objects whose properties are all inline functions/methods.
	checkAllInlineFunctionObjects: false,
	// Check pure relative-import object barrels (`{ importedA, importedB }`).
	checkRelativeImportBarrels: true,
	// Static property names ignored on Object.assign and static attachments.
	ignoredStaticProperties: [
		'displayName',
		'defaultProps',
		'propTypes',
		'contextTypes',
		'childContextTypes',
		'getDerivedStateFromProps',
		'getDerivedStateFromError',
		'whyDidYouRender',
		'preload',
		'getAssetUrls',
		'moduleId',
		'override',
	],
}
```

## Examples

### Invalid

```typescript
const helperA = () => {};
const helperB = () => {};
export const utils = { helperA, helperB };
```

```typescript
const useFeatureA = () => {};
export const featureApi = { useFeatureA };
```

```typescript
import { getDateRange } from './getDateRange';
import { sortChartData } from './sortChartData';
export const timeUtils = { getDateRange, sortChartData };
```

```typescript
const sanitizeState = () => {};
const usePersistClientData = () => {};
export const sanitize = Object.assign(sanitizeState, { usePersistClientData });
```

```typescript
export class Utils {
	static a() {}
	static b() {}
}
```

```typescript
export namespace Utils {
	export function a() {}
	export function b() {}
}
```

### Valid

```typescript
// Pure constants and lookup maps
export const STATUS_COLORS = {
	ACTIVE: 'green',
	CLOSED: 'grey',
} as const;
```

```typescript
// Config objects with inline callbacks
export const columnDefinition = {
	id: 'status',
	header: () => 'Status',
	cell: () => null,
};
```

```typescript
// Single-reader Relay query + reader pair
export const loadQuery = {
	query: graphql`
		query ExampleQuery {
			id
		}
	`,
	readData: (data: unknown) => data,
};
```

```typescript
// PascalCase React compound components
const Card = () => null;
const Header = () => null;
export const RecommendationCard = Object.assign(Card, { Header });
```

```typescript
// React Sweet State actions
import type { Action } from 'react-sweet-state';
export const actions = {
	setOpen:
		(open: boolean): Action<State> =>
		({ setState }) => {
			setState({ open });
		},
	reset:
		(): Action<State> =>
		({ setState }) => {
			setState({ open: false });
		},
};
```

## Autofix

This rule does not provide an ESLint autofix. Splitting bundled exports into separate files and
rewriting consumer imports requires cross-file refactoring.
