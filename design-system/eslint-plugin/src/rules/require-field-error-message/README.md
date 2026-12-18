Requires component-driven Atlassian Design System `Field` components to provide a non-empty
`errorMessage`.

`Field` displays an error message automatically only when it receives a `component`. Render-prop
fields control their own error rendering, so this rule does not check them.

## Why this rule exists

When a user makes an input error, they need text that identifies the error and describes it. This
supports
[WCAG 2.2 Success Criterion 3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html).
Requiring `errorMessage` for component-driven `Field` helps ensure the built-in error state has
content to present, rather than relying on colour or an error indicator alone.

## Examples

### Incorrect

```tsx
import { Field } from '@atlaskit/form';

<Field component={TextField} name="username" />;
```

```tsx
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage="" name="username" />;
```

### Correct

```tsx
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage="Enter a username" name="username" />;
```

```tsx
import { Field } from '@atlaskit/form';

<Field>{({ fieldProps }) => <TextField {...fieldProps} />}</Field>;
```

## Scope

The rule checks direct named and default `Field` imports from `@atlaskit/form` and its Field entry
points, including aliases. It evaluates direct JSX props and statically-known object spreads. Fields
with a non-static `validate` prop are out of scope because `Field` can render the validator's error
text. Unknown runtime spreads, namespaces, CommonJS imports, re-exports, and wrapper components are
also out of scope.

It reports missing messages and statically empty values: whitespace-only strings, empty template
literals, `null`, `undefined`, `true`, and `false`. Dynamic values are not evaluated.
