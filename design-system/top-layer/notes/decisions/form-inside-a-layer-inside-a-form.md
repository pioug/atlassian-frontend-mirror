# Decision: a form inside a layer handles its submit in the capture phase

**Date:** 2026-12-09. **Status:** decided for the top-layer rollout. No code in
`@atlaskit/top-layer`.

## Decision

The top layer does nothing about forms. A component that renders its own `<form>` inside a layer
handles that form's submit in the capture phase (`onSubmitCapture`) behind
`fg('platform-dst-top-layer')`, and keeps `onSubmit` with the gate off.

## What the browser does

With the top layer, a layer renders in place, so a layer opened from inside a `<form>` is a DOM
descendant of that form. A `<form>` inside the layer is then a form inside a form.

Browsers stop a `submit` event at an ancestor `<form>`. The capture phase runs from `window` to the
inner form. The bubble phase runs from the inner form up to the element under the outer form, and
then stops: the outer form and everything above it do not get the event. Measured with a page built
with DOM calls, in Chromium 151, Firefox 153 and WebKit 26.5 (Playwright 1.62).

React listens for `onSubmit` with a bubble listener on its root container. When the root is above
the outer form (the usual case), that listener never runs. So the inner form's `onSubmit`, and its
`preventDefault()`, never run, and the browser submits the inner form natively: a GET to the page
URL with the inner form's named fields. The page reloads and what the user typed is lost. React's
capture listener on the root does run, so `onSubmitCapture` works, nested or not.

Limit: if a React root sits between the two forms, `onSubmit` runs. The rule is still safe there.

## What a layer inside a form does, by content

| Inside the layer                                                       | Top layer (in place)                                                     | Legacy (Portal)                                                               |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Its own `<form>`, submit by click or Enter                             | native GET of the inner form; its `onSubmit` does not run                | inner `onSubmit`, then the host `onSubmit` (React bubbles through the Portal) |
| `<button>` with no `type`, or `type="submit"`, with no form of its own | submits the host form                                                    | nothing                                                                       |
| Enter in a text input with no form of its own                          | implicit submission of the host form (when the host has a submit button) | nothing                                                                       |
| Named inputs with no form of its own                                   | part of the host form (`form.elements`, `FormData`, validity)            | not in the host form                                                          |
| DS `Button` with the default type                                      | nothing: it defaults to `type="button"`                                  | nothing                                                                       |

Legacy `Popup` with `shouldRenderToParent` already renders in place, so it behaves like the top
layer column on both gate values.

Only the first row loses user data. In the other rows the host form's own handler runs, so a host
that cancels its submit does not reload, but it can save early.

## Why the top layer does nothing

- Rendering in place is a top-layer decision. The browser behaviour above is the same for any
  element in place, not a top-layer bug.
- The top layer cannot run a consumer's React handlers. A top-layer `preventDefault()` on the inner
  submit stops the reload but makes the button do nothing.
- The component that owns the inner form is the one place that fixes every host at once.

## The pattern

```tsx
<form
	onSubmit={fg('platform-dst-top-layer') ? undefined : handleSubmit}
	onSubmitCapture={fg('platform-dst-top-layer') ? handleSubmit : undefined}
>
```

With the gate on, a host form's `onSubmit` no longer sees the inner submit. Hosts with a guard
against it (for example `PriorityForm.tsx` in Jira priorities) keep working; the guard becomes dead
code on that path.

A form that can also be the host skips a submit that is not its own, because the capture phase
passes through the host on its way to the inner form.

## Known sites (9 Dec 2026)

- `@atlaskit/media-avatar-picker` `AvatarPickerDialog` inside the Jira priority form (Pollinator
  AddPriority): fixed with this pattern (#596377).
- Jira Forge custom field popup in the issue navigator (Pollinator, `/issues/?` reload): fix in
  progress with this pattern.
- `@atlaskit/form` `Form` with JSX children: does this itself, with the skip above. This covers the
  create team dialog and the create project form (both reloaded the page inside a Jira host form).
  `Form` with function children does not: the consumer renders the `<form>` and uses the pattern.
- Jira recur work item form (`RecurWorkForm.tsx`) and Forge UI `FormInlineEdit.tsx`: already use
  this pattern.
- Goal create popup in the work item inline edit (HOT-308338): fixed another way (#538161).
