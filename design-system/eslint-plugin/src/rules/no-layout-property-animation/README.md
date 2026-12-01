Do not animate `width`, `height`, `margin`, `padding`, or `border-width` (including their longhands)
with `transitionProperty`. Animate `transform` instead. When a real size change is required, use
`Resizing` or `useResizing`.

`border`, `border-color`, and `outline-width` are not reported. `border-color` does not move layout,
and `border` is often a color transition. Outlines do not take up space.

`top`, `left`, `right`, and `bottom` are not reported. With `position: absolute` they do not cause
layout shift, so the rule cannot be sure enough to flag them.

The rule matches an exact literal ident. It does not parse `transition: 'height 200ms linear'` or
`transitionProperty: 'height, opacity'`. `expand-motion-shorthand` expands an unquoted `transition`
shorthand so this rule can see `transitionProperty`.

## Examples

Incorrect:

```js
cssMap({
	root: {
		transitionProperty: 'height',
	},
});
```

Correct:

```js
cssMap({
	root: {
		transitionProperty: 'transform',
	},
});
```
