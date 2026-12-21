Props across the Atlassian Design System can be deprecated when they are no longer fit for purpose
or when their use at scale poses a risk.

## Examples

Anything that can be used as props from Atlassian Design System components can be violations when
marked as deprecated.

### Incorrect

```tsx
<ButtonItem cssFn={cssFn()} />
            ^^^^

<Drawer overrides={overrides} />
        ^^^^^^^^^
```

## Options

The rule can take one option: `deprecatedConfig`, if not provided the rule will use an internal
config. If provided the rule will use the passed in config instead.

### deprecatedConfig

Each deprecated prop maps to entries with the following fields:

- `moduleSpecifier`, which is the module specifier of the package in which the prop was deprecated.
  For example: `@atlaskit/button`.
- `namedSpecifiers` **(optional)**, which is an array of named specifiers of the package in which
  the prop was deprecated. For example: `Button`.
- `actionableVersion` **(optional)**, which is the version of the package in which the prop can be
  actioned on. For example: `1.0.0`.

Save this example as `deprecated-apis.json`:

```json
{
	"cssFn": [
		{
			"moduleSpecifier": "@atlaskit/menu"
		}
	]
}
```

```js
// eslint.config.cjs
const { plugin } = require('@atlaskit/eslint-plugin-design-system');
const deprecatedConfig = require('./deprecated-apis.json');

module.exports = [
	{
		plugins: { '@atlaskit/design-system': plugin },
		rules: {
			'@atlaskit/design-system/no-deprecated-apis': ['error', { deprecatedConfig }],
		},
	},
];
```

Use `filterActionableDeprecations` to filter a custom configuration against the versions listed in
your root `package.json` dependencies. The helper takes JSON strings and returns a JSON string.

```js
// eslint.config.cjs
const { plugin, filterActionableDeprecations } = require('@atlaskit/eslint-plugin-design-system');
const deprecatedConfig = require('./deprecated-apis.json');
const packageJson = require('./package.json');
const actionableConfig = JSON.parse(
	filterActionableDeprecations(JSON.stringify(deprecatedConfig), JSON.stringify(packageJson)),
);

module.exports = [
	{
		plugins: { '@atlaskit/design-system': plugin },
		rules: {
			'@atlaskit/design-system/no-deprecated-apis': [
				'error',
				{ deprecatedConfig: actionableConfig },
			],
		},
	},
];
```
