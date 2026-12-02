A direct child of `StaggeredEntrance` must be `Motion`. Any other direct element is reported.

An expression is reported only when it is a `.map` whose callback returns something other than
`Motion`, or returns `Motion` with no `key`. The rule does not follow a helper, a fragment's
children, or a component that itself renders `Motion`. A direct fragment is not selected.

## Examples

Incorrect:

```jsx
<StaggeredEntrance>
	<div />
</StaggeredEntrance>
```

```jsx
<StaggeredEntrance>
	{items.map((item) => (
		<Motion />
	))}
</StaggeredEntrance>
```

Correct:

```jsx
<StaggeredEntrance>
	<Motion />
	{items.map((item) => (
		<Motion key={item.id} />
	))}
</StaggeredEntrance>
```
