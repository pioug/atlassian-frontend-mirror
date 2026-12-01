# Total Spinner Time

Total Spinner Time counts the full duration of completed UFO holds classified as visual. A 500 ms hold counts for 500 ms even if its spinner only appears for the last
300 ms. Overlapping holds count once. A hold attributed to the interaction counts in full even when it starts
before or ends after the standard measurement window. TST can exceed the window duration.

UFO Placeholder and Suspense classify their holds from the fallback when it mounts. A declared
component or loading message counts. An empty fallback keeps the readiness hold open without
adding spinner time. A custom component counts even if it ultimately returns null.

Generic `UFOLoadHold` and `context.hold()` registrations default to visual. For a readiness hold
that runs independently of any loading cue, request observability-owner review before setting
`isVisualHold` to false. Check sibling and parent cues as well as the component’s own UI.

```tsx
<UFOLoadHold name="assignee-results" hold={isLoading} type="network">
	{showSkeleton ? <Skeleton /> : null}
</UFOLoadHold>
```

Use `type` to describe what is loading and `isVisualHold` to indicate that the hold has a loading cue.

When `platform_ufo_loading_state_tst` is enabled, an eligible interaction with no qualifying visual
hold reports zero. Detailed payloads may include `spinnerInfo` with the hold start and end in
milliseconds relative to interaction start, the hold type, and an optional short hold name.
