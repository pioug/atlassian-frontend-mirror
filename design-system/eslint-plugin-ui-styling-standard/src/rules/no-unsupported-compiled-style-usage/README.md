Compiled recognizes local `css()` values and `cssMap()` entries used in the `css` prop. Component
`xcss` and named `*Xcss` props can receive an extracted class when the component applies it. Passing
a style directly to `className`, an arbitrary JSX prop, or an Atlaskit docs template does not
extract its CSS. Wrap a docs example in an element that applies the style.

This opt-in rule checks direct uses of bindings from `@atlaskit/css` and `@compiled/react`.

```tsx
const styles = cssMap({ root: { display: 'flex' } });

<div css={styles.root} />;
md`Example: ${<div css={styles.root} />}`;
```
