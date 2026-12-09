# Total Spinner Time

Total Spinner Time counts the full duration of completed UFO holds classified as visual. A 500 ms hold counts for 500 ms even if its spinner only appears for the last
300 ms. Overlapping holds count once. A hold attributed to the interaction counts in full even when it starts
before or ends after the standard measurement window. TST can exceed the window duration.

UFO Placeholder and Suspense classify their holds from the fallback when it mounts. A declared
component or loading message counts. An empty fallback keeps the readiness hold open without
adding spinner time. A custom component counts even if it ultimately returns null.

Every other hold defaults to non-visual. This covers `UFOLoadHold`, `context.hold()`,
`context.addHoldByID()`, `startDataFetchHold`, and direct `addHold` calls. The loading components
mark their own holds visual: ADS `Spinner` (including components that render it, such as loading
buttons and select loading indicators), ADS `Skeleton`, the media card loading bar and loading
hold, and media image loading. A component that draws its own loading cue without one of these sets `isVisualHold`.

```tsx
<UFOLoadHold name="assignee-results" hold={isLoading} type="network" isVisualHold>
	<CustomResultsShimmer />
</UFOLoadHold>
```

Use `type` to describe what is loading and `isVisualHold` to indicate that the hold has a loading cue.

When `platform_ufo_loading_state_tst` is enabled, an eligible interaction with no qualifying visual
hold reports zero. `metric:tst` is rounded up to whole milliseconds. Detailed payloads may include `spinnerInfo` in the interaction's custom data, which reaches the
processed experience event as `custom:spinnerInfo`. Each entry has the hold start and end in
milliseconds relative to interaction start, the hold type, and an optional short hold name.
