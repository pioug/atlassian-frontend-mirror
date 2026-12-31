# @atlaskit/emoji

## 73.18.6

### Patch Changes

- [`21eff5ce31e1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21eff5ce31e1e) -
  Cleanup `feature_gate` `platform_emoji_search_top`. The emoji picker now always shows search above
  the category tabs, and the upload and delete panels always fill the picker.
- Updated dependencies

## 73.18.5

### Patch Changes

- [`20e9fee412c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20e9fee412c0a) -
  Keep editor mention email search and its picker layout enabled permanently after rollout.
- Updated dependencies

## 73.18.4

### Patch Changes

- [`57a45d390cd70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57a45d390cd70) -
  Migrate `platform_editor_emoji_hover_show_tooltip` to `@atlaskit/platform-feature-experiments` and
  remove its legacy registry entry. The existing Statsig parameter, fallback, and exposure behavior
  are preserved.

  Remove the unused `@atlaskit/tmp-editor-statsig` dependency from `@atlaskit/editor-plugin-emoji`.

- Updated dependencies

## 73.18.3

### Patch Changes

- [`13003ab9aaec7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13003ab9aaec7) -
  Focus emoji picker search after async load when hosted inside an owning top-layer popup behind
  platform-dst-top-layer.

## 73.18.2

### Patch Changes

- [`f39ef8cdd4a45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f39ef8cdd4a45) -
  A11Y-55141: return keyboard focus to the Delete emoji button that opened the Remove emoji
  confirmation when that confirmation is cancelled, rather than only to the emoji that owns the
  button. The focus target is behind the platform_ally_emoji_fixes_various_2 feature gate, nested
  inside the existing platform_ally_emoji_fixes_various gate that already controls whether focus is
  restored at all; with the new gate off, focus falls back to the emoji cell as before.
- [`ad63c090e4038`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad63c090e4038) -
  A11Y-55043: return keyboard focus to the Add custom emoji button that opened the custom emoji
  upload panel when the panel is cancelled, including the no-results trigger which previously had no
  id to restore focus to. Behind the platform_ally_emoji_fixes_various_2 feature gate.
- [`5ff62fcc8fe92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ff62fcc8fe92) -
  Make the custom emoji delete button in the emoji picker operable with a keyboard, behind the
  platform_ally_emoji_fixes_various_2 feature gate. The button no longer has tabindex="-1", so it
  becomes a tab stop while its emoji cell has focus, and Enter or Space on it deletes the emoji
  instead of selecting it.
- [`3979e8432bc59`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3979e8432bc59) -
  A11Y-54951: the emoji picker now clamps itself to the viewport width and keeps a usable height at
  a 320 x 256 CSS px viewport, so the page no longer scrolls horizontally and no picker content is
  cut off (behind platform_ally_emoji_fixes_various_2)
- Updated dependencies

## 73.18.1

### Patch Changes

- [`0805641d6f965`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0805641d6f965) -
  Behind `platform_emoji_reduce_rerenders`: an emoji shown from its optimistic image URL keeps the
  same image element when the emoji provider resolves, instead of being unmounted and mounted again.
- [`ccb67191c40e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccb67191c40e0) -
  Behind `platform_emoji_reduce_rerenders`: hovering or focusing an emoji in the picker no longer
  re-renders every emoji in the list.
- [`9ef2e99f0c6e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ef2e99f0c6e6) -
  Behind `platform_emoji_reduce_rerenders`: `ResourcedEmoji` no longer re-renders when its parent
  re-renders with unchanged props, and no longer looks the emoji up again when it is given a new
  `emojiId` object with the same values.
- Updated dependencies

## 73.18.0

### Minor Changes

- [`baf51f921e546`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baf51f921e546) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.17.1

### Patch Changes

- Updated dependencies

## 73.17.0

### Minor Changes

- [`9b99ce465ee6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b99ce465ee6a) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`89f63f7808251`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89f63f7808251) -
  Replace type escapes with correct types. The compiled JavaScript does not change. Four exported
  types change:

  - `emojiPlaceholderTestId` is `(shortName: string) => string`, narrowed from `any`.
  - `EmojiPickerInternal.defaultProps.size` is `PickerSize`, narrowed from `string`.
  - `ResolveReject.reject` takes `reason?: unknown`, widened from `any`.
  - `toneSelectedEvent` takes `skinToneModifier: string | undefined`, widened from `string`.

- Updated dependencies

## 73.16.1

### Patch Changes

- [`b35ba13c5868a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b35ba13c5868a) -
  Split EmojiUploadPicker.tsx into smaller modules. No behaviour or export changes.
- [`838befe73b78c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/838befe73b78c) -
  Split EmojiPickerList.tsx into smaller modules and a hook. No behaviour or export changes.
- [`7fad61ee3cd8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fad61ee3cd8d) -
  Split EmojiActions.tsx into smaller modules. No behaviour or export changes.
- [`7cfaca5c61462`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cfaca5c61462) -
  Split EmojiResource.ts: provider loading and shared state move to an internal base class,
  EmojiResourceBase. EmojiResource keeps the same public and protected members and exports.
- Updated dependencies

## 73.16.0

### Minor Changes

- [`f1bf16af9e4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bf16af9e4d3) -
  Use ADS Popup for the new Editor toolbar’s Emoji button and the panel toolbar’s Add emoji button
  when `platform-dst-top-layer` is enabled. Set `hasOwningPopup` on EmojiPicker when its popup
  provides the dialog semantics and manages initial focus.

## 73.15.5

### Patch Changes

- Updated dependencies

## 73.15.4

### Patch Changes

- [`6e6ab5b8d1edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e6ab5b8d1edd) -
  Enable noUncheckedIndexedAccess and suppress newly reported TypeScript errors.
- Updated dependencies

## 73.15.3

### Patch Changes

- Updated dependencies

## 73.15.2

### Patch Changes

- Updated dependencies

## 73.15.1

### Patch Changes

- [`51454e7d03cf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51454e7d03cf5) -
  Cleanup `feature_gate` `platform_emoji_adaptive_image_size`. `ResourcedEmoji` now always reuses
  provider-supplied MDPI images when they cover the rendered size, upgrades to catalogue images for
  larger or denser displays, and falls back to the catalogue image when the small image fails to
  load.
- Updated dependencies

## 73.15.0

### Minor Changes

- [`e9acaccc8c980`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9acaccc8c980) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`441925aace455`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/441925aace455) -
  Use checked property access for emoji media representations, browser capabilities, and cached
  tokens.
- [`7e9fc7eb94e02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e9fc7eb94e02) -
  Use typed picker category groups and row tracking, and type the picker element ref as mutable.
- Updated dependencies

## 73.14.4

### Patch Changes

- [`b92453c70adca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b92453c70adca) -
  Move the tone preview button's static `overflow: hidden` inline style into its static styles. No
  visual change.
- [`392df24f8feae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/392df24f8feae) -
  Convert the internal `EmojiDeletePreview` component from a class to a function component. No
  behaviour change.
- [`e8655350ef344`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8655350ef344) -
  Convert the internal `EmojiPickerTabPanel` component from a class to a function component. No
  behaviour change.
- [`e2c75cdc22fba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2c75cdc22fba) -
  Convert the internal `Scrollable` component from a class to a function component. Its imperative
  `reveal` and `scrollToBottom` ref API is unchanged. No behaviour change.
- [`49801f58028d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49801f58028d5) -
  Convert `EmojiTypeAheadList` from a class to a function component. The `ref` still exposes
  `selectNext`, `selectPrevious` and `chooseCurrentSelection`. No behaviour change.
- Updated dependencies

## 73.14.3

### Patch Changes

- [`df256b1b64aa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df256b1b64aa4) -
  Use checked properties for emoji representations, productivity colours and hidden metadata.
- Updated dependencies

## 73.14.2

### Patch Changes

- Updated dependencies

## 73.14.1

### Patch Changes

- [`b9ed3695cbd10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9ed3695cbd10) -
  Use localized "Emoji {name}" accessible names for non-interactive emoji and preserve resolved
  names during optimistic rendering behind platform_emoji_descriptive_image_labels.

## 73.14.0

### Minor Changes

- [`f7c2d3b5c98fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7c2d3b5c98fb) -
  Remove unused legacy React dependencies from Emoji and keep the server and client markup identical
  in its SSR example.

## 73.13.1

### Patch Changes

- Updated dependencies

## 73.13.0

### Minor Changes

- [`56ada983101a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ada983101a3) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`f907b0c8739f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f907b0c8739f4) -
  Replace the `as any` casts in emoji browser feature detection with narrow typed casts. No public
  API or runtime change.
- [`4f7caba1e37ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f7caba1e37ae) -
  Type the exported `maxImageCached` and `maxImageSize` constants as `number` and
  `toneEmojiShortName` as `string` instead of `any`. No runtime change.
- [`e2e61660ab977`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2e61660ab977) -
  Type the internal `findByShortName` retry in `EmojiResource` with `OptionalEmojiDescription`
  instead of `any`. No public API or runtime change.
- [`563dbc877982d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/563dbc877982d) -
  Widen the parameters of `isPromise`, `isEmojiVariationDescription` and `extractErrorInfo` from
  `any` to `unknown`. Every value accepted before is still accepted. No runtime change.
- [`7a1aee63128b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a1aee63128b2) -
  Widen the parameters of the emoji `debug` logger, `leftClick` and `mouseLocation` from `any` to
  `unknown`. Every value accepted before is still accepted. No runtime change.
- [`a1e8cc85a4d9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1e8cc85a4d9f) -
  Type the internal `MediaImageLoader` queue resolver as returning `void` instead of `any`. No
  public API or runtime change.
- [`e2a3b4ebaa384`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2a3b4ebaa384) -
  Replace explicit `any` on the `recordSucceededEmoji` and `recordFailedEmoji` analytics helpers
  with the curried signature they already implement. No runtime change.
- [`7636768214995`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7636768214995) -
  Type the internal `EmojiRepository` lookup maps with `string | undefined` keys instead of `any`.
  No public API or runtime change.
- [`a2287a28563ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2287a28563ba) -
  Replace explicit `any` on the `recordSelectionSucceededSli` and `recordSelectionFailedSli`
  analytics helpers with the signatures they already implement. No runtime change.
- [`bc2aacc4f4f67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc2aacc4f4f67) -
  Remove the never-read private `mediaApiToken` field from `SiteEmojiResource`, along with the
  `@ts-ignore` that hid it. The token is still registered with the `TokenManager` as before.
- [`80d61560d60a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80d61560d60a3) -
  Replace explicit `any` on the `skinTones` and `getSkinTone` analytics helpers with the types they
  already return. No runtime change.
- [`cc8d109ee088e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc8d109ee088e) -
  Replace explicit `any` on the `emojiPickerEvent`, `skintoneSelectorEvent` and `emojiUploaderEvent`
  analytics builders with their real signatures. `attributes` accepts the same values `createEvent`
  does. No runtime change.
- [`335cea658c299`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/335cea658c299) -
  Replace explicit `any` on `withSampling` with `WithSamplingUFOExperience`, and remove
  `transition`, `getId` and `exportData` from `WithSamplingUFOExperience`. The sampled wrapper never
  exposed those methods at runtime, so calling them already threw. No runtime change.
- Updated dependencies

## 73.12.6

### Patch Changes

- Updated dependencies

## 73.12.5

### Patch Changes

- Updated dependencies

## 73.12.4

### Patch Changes

- [`3c909c550e172`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c909c550e172) -
  Clean up the `nike_r19_render_unmount` feature gate. Detached trees now always mount with the
  React 18/19 `createRoot` API and unmount with `root.unmount()`; the legacy `ReactDOM.render` path
  is removed.
- Updated dependencies

## 73.12.3

### Patch Changes

- Updated dependencies

## 73.12.2

### Patch Changes

- [`df10e67344d30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df10e67344d30) -
  Route `asciiApi` through `/gateway/api/elements/emoji` when the emoji provider migration gates and
  `use-elements-emoji-path-rewrite-for-ascii` are on.

## 73.12.1

### Patch Changes

- Updated dependencies

## 73.12.0

### Minor Changes

- [`0657cffaba89e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0657cffaba89e) -
  Add opt-in `shouldFitContainer` and `onUploadCancelled` props to `EmojiUploader`.
  `shouldFitContainer` lets the uploader fill its container and grow to the form's height, instead
  of the emoji picker footer's fixed 350 × 120px box, so it can be hosted in a modal or on a page.
  `onUploadCancelled` is called when the user cancels with the Cancel button or the Escape key.
  Existing usage is unchanged.

## 73.11.13

### Patch Changes

- Updated dependencies

## 73.11.12

### Patch Changes

- [`612ed06c5bf18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/612ed06c5bf18) -
  Use the migration gate to control emoji provider URL rewrites, and use the Elements Stargate
  endpoint for optimistic emoji image URLs generated by Company Hub.

## 73.11.11

### Patch Changes

- [`ba9b96843efc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba9b96843efc4) -
  Route the last batch of emoji provider integrations through the Reactions service with
  migrate-remaining-emoji-provider-integrations-pt-2
- Updated dependencies

## 73.11.10

### Patch Changes

- Updated dependencies

## 73.11.9

### Patch Changes

- Updated dependencies

## 73.11.8

### Patch Changes

- Updated dependencies

## 73.11.7

### Patch Changes

- Updated dependencies

## 73.11.6

### Patch Changes

- [`a77e445e2fe88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a77e445e2fe88) -
  Cleanup `feature_gate` `platform_emoji_skin_tone_blur_fix`. The skin tone selector now always
  keeps focus while a tone is chosen, only dismisses when focus leaves the actions area, and keeps
  the search row layout stable.
- Updated dependencies

## 73.11.5

### Patch Changes

- Updated dependencies

## 73.11.4

### Patch Changes

- Updated dependencies

## 73.11.3

### Patch Changes

- Updated dependencies

## 73.11.2

### Patch Changes

- Updated dependencies

## 73.11.1

### Patch Changes

- Updated dependencies

## 73.11.0

### Minor Changes

- [`da183d34466cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da183d34466cf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.10.13

### Patch Changes

- Updated dependencies

## 73.10.12

### Patch Changes

- Updated dependencies

## 73.10.11

### Patch Changes

- Updated dependencies

## 73.10.10

### Patch Changes

- Updated dependencies

## 73.10.9

### Patch Changes

- [`30a299e73b260`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30a299e73b260) -
  Behind platform_emoji_search_top or the platform_editor_slash_command experiment: move the emoji
  picker search above the category tabs and focus it on open. While the upload or delete panel is
  open, show only that panel, at the same height as the default picker, and tighten the Create an
  emoji with Rovo upload layout
- Updated dependencies

## 73.10.8

### Patch Changes

- Updated dependencies

## 73.10.7

### Patch Changes

- Updated dependencies

## 73.10.6

### Patch Changes

- Updated dependencies

## 73.10.5

### Patch Changes

- [`7413f134758c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7413f134758c7) -
  Keep the shipped emoji scaling behavior in the editor and renderer and remove its experiment.
- Updated dependencies

## 73.10.4

### Patch Changes

- Updated dependencies

## 73.10.3

### Patch Changes

- Updated dependencies

## 73.10.2

### Patch Changes

- [`fd3e0001cc7cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd3e0001cc7cf) -
  Cleanup `experiment` `platform_editor_emoji_default_scale`. Emoji are now always requested at the
  `XXXHDPI` scale.
- Updated dependencies

## 73.10.1

### Patch Changes

- Updated dependencies

## 73.10.0

### Minor Changes

- [`63508af3e9b36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63508af3e9b36) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.9.1

### Patch Changes

- Updated dependencies

## 73.9.0

### Minor Changes

- [`3997c7f684b32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3997c7f684b32) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.8.2

### Patch Changes

- [`118fd43a711bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/118fd43a711bf) -
  Hide the Atlassian emoji with ID `atlassian-middle_finger` from the emoji picker behind the
  `platform_teamoji_relentless_suffering` feature gate.
- Updated dependencies

## 73.8.1

### Patch Changes

- Updated dependencies

## 73.8.0

### Minor Changes

- [`805e14e739a57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/805e14e739a57) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.7.1

### Patch Changes

- Updated dependencies

## 73.7.0

### Minor Changes

- [`c9aa1da87dfcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9aa1da87dfcf) -
  Add optional product-supplied credit checks for AI emoji creation. Editor emoji pickers read the
  existing AI plugin credit action, exposed to Editor consumers through
  `emoji.actions.getAICreditStatus`. Confluence enables enforcement with confluence_ubp_ai_credits.

  Share the picker credit callback through the existing emoji context instead of intermediate props.

### Patch Changes

- Updated dependencies

## 73.6.14

### Patch Changes

- Updated dependencies

## 73.6.13

### Patch Changes

- Updated dependencies

## 73.6.12

### Patch Changes

- Updated dependencies

## 73.6.11

### Patch Changes

- [`d4efef85d567c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4efef85d567c) -
  Remove redundant aria-label on category selector images

## 73.6.10

### Patch Changes

- Updated dependencies

## 73.6.9

### Patch Changes

- Updated dependencies

## 73.6.8

### Patch Changes

- Updated dependencies

## 73.6.7

### Patch Changes

- [`2832efe885646`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2832efe885646) -
  Cleanup `feature_gate` `platform_suppression_removal_fix_reactions`. The accessibility fixes for
  reactions and emoji (no tab stops on non-interactive tooltip/picker wrappers, focus support on
  reaction dialog tabs, blur dismissal for emoji actions, button role on typeahead items) are now
  permanent.
- Updated dependencies

## 73.6.6

### Patch Changes

- [`bd7e009f368a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd7e009f368a8) -
  Clean up feature gate `platform_bitbucket_fix_shortname_and_ordering`. Emoji provider lookup order
  is now always forwarded, and the Bitbucket transformer always preserves emoji id and text when
  parsing and serializing.

## 73.6.5

### Patch Changes

- Updated dependencies

## 73.6.4

### Patch Changes

- [`3c8339e0b216d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c8339e0b216d) -
  Remove last reference to `platform_teamoji_26_refresh_emoji_picker_user_id` feature gate for
  archival
- [`3c674a49fb3fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c674a49fb3fc) -
  Use the internationalised error label for the emoji error message icon, behind the
  `platform_ally_emoji_fixes_various` feature gate.
- Updated dependencies

## 73.6.3

### Patch Changes

- [`a7ee77f5fb468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7ee77f5fb468) -
  [ux] Correct the "Remove emoji" heading to h2 when `platform_ally_emoji_fixes_various` is enabled.

## 73.6.2

### Patch Changes

- [`157b7c1f3d2e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/157b7c1f3d2e0) -
  Restore focus to the emoji's delete button after cancelling deletion in the emoji picker, behind
  the `platform_ally_emoji_fixes_various` feature gate.
- Updated dependencies

## 73.6.1

### Patch Changes

- [`a91d94fc24642`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a91d94fc24642) -
  Return focus to the productivity colour button after selecting a colour with the keyboard, behind
  the `platform_ally_emoji_fixes_various` feature gate.
- Updated dependencies

## 73.6.0

### Minor Changes

- [`3d2733c4e7948`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d2733c4e7948) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.5.1

### Patch Changes

- [`b077233b28755`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b077233b28755) -
  Restore Tab focus and Enter activation for the skin tone picker in Safari behind
  `platform_ally_emoji_fixes_various`.
- [`d6fd42be3082d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6fd42be3082d) -
  Update feature gate for focus fix to platform_ally_emoji_fixes_various

## 73.5.0

### Minor Changes

- [`77aeba2398de1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77aeba2398de1) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.4.11

### Patch Changes

- [`f11baec59d920`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11baec59d920) -
  Translate Atlassian emoji subcategory headings behind platform_ally_emoji_fixes_various.
- Updated dependencies

## 73.4.10

### Patch Changes

- Updated dependencies

## 73.4.9

### Patch Changes

- [`d9151fc03c40e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9151fc03c40e) -
  Inset the emoji category focus outline so it stays clear of the picker edge.

## 73.4.8

### Patch Changes

- [`0194650c85835`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0194650c85835) -
  Closes the productivity colour selector on Escape and restores focus to its trigger behind the
  `platform_emoji_color_picker_escape_focus` feature gate.
- Updated dependencies

## 73.4.7

### Patch Changes

- Updated dependencies

## 73.4.6

### Patch Changes

- [`af710251cf46e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af710251cf46e) -
  Match the custom emoji name input's accessible name to its visible label behind the
  `platform_ally_emoji_fixes_various` feature gate.
- [`2c7cd60cc134e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c7cd60cc134e) -
  Update the emoji picker search label under platform_ally_emoji_fixes_various

## 73.4.5

### Patch Changes

- [`ec809235e06d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec809235e06d2) -
  Announce duplicate emoji name errors and focus the name field behind
  platform_ally_emoji_fixes_various.
- Updated dependencies

## 73.4.4

### Patch Changes

- Updated dependencies

## 73.4.3

### Patch Changes

- Updated dependencies

## 73.4.2

### Patch Changes

- [`5764694cfc17a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5764694cfc17a) -
  Cleanup `feature_gate` `platform_emoji_prevent_img_src_changing`. Page-title emoji keep their
  optimistic image src through the unconditional optimistic-image path.

## 73.4.1

### Patch Changes

- [`52041aceb2dbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52041aceb2dbb) -
  Restore focus to the Add custom emoji button after cancelling behind
  platform_ally_emoji_fixes_various
- [`17e8d92cb49c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17e8d92cb49c7) -
  [ux] Mark emoji picker images as decorative while preserving the interactive emoji's accessible
  name, behind the `platform_ally_emoji_fixes_various` feature gate.

## 73.4.0

### Minor Changes

- [`df88d83ca2263`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df88d83ca2263) -
  Add an optional asciiApi URL to EmojiResourceConfig for the confluence_on_demand_emoji_repository
  experiment.

### Patch Changes

- [`5dd091d3c082d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd091d3c082d) -
  Remove the presentation role from the emoji picker search wrapper behind
  platform_ally_emoji_fixes_various
- Updated dependencies

## 73.3.9

### Patch Changes

- Updated dependencies

## 73.3.8

### Patch Changes

- [`12727dc9ff879`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12727dc9ff879) -
  Reuse the provider's MDPI image for compact standard and Atlassian emojis behind
  platform_emoji_adaptive_image_size when it has enough pixels for the display. Preserve catalogue
  images for larger or denser displays and providers without a suitable URL.

## 73.3.7

### Patch Changes

- Updated dependencies

## 73.3.6

### Patch Changes

- [`f4da5385edc9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4da5385edc9c) -
  Remove stale type-import lint suppressions
- Updated dependencies

## 73.3.5

### Patch Changes

- Updated dependencies

## 73.3.4

### Patch Changes

- [`9b9d696992cfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b9d696992cfc) -
  Remove the rolled-out TeamEmoji 26 picker gates and experiments, keeping the refreshed picker
  behavior.
- Updated dependencies

## 73.3.3

### Patch Changes

- Updated dependencies

## 73.3.2

### Patch Changes

- Updated dependencies

## 73.3.1

### Patch Changes

- Updated dependencies

## 73.3.0

### Minor Changes

- [`69008f6bdcb98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69008f6bdcb98) -
  Adjust all mention picker rows and emoji results to use 6px vertical padding, 8px between rows,
  and 2px between primary and secondary text behind platform_editor_mentions_email_search.

  Center the avatar and text within the 50px selection row and reserve the 8px gap outside the
  selection and focus backgrounds.

  Share the presentational picker row between mentions and emoji through
  `@atlaskit/user-picker/picker-item-content`.

  Apply the same gated preview spacing to the emoji picker footer, and use 12px horizontal padding
  and avatar-to-text spacing for both mentions and emoji.

  Consolidate byline formatting within the email-search layout, keeping the original byline
  components in the legacy path and subtext presentation internal to each layout.

### Patch Changes

- Updated dependencies

## 73.2.1

### Patch Changes

- [`d5c2acafa064f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5c2acafa064f) -
  Cleanup feature gate `platform_emoji_prevent_img_src_changing_all`. Preserve optimistic emoji
  images when catalogue data arrives on all surfaces.

## 73.2.0

### Minor Changes

- [`6dfebc2196fe9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dfebc2196fe9) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 73.1.4

### Patch Changes

- [`7d53c27c745c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d53c27c745c7) -
  Route remaining emoji provider integrations through the Reactions service with
  migrate-remaining-emoji-provider-integrations and support relative gateway URLs

## 73.1.3

### Patch Changes

- Updated dependencies

## 73.1.2

### Patch Changes

- Updated dependencies

## 73.1.1

### Patch Changes

- Updated dependencies

## 73.1.0

### Minor Changes

- [`5157e2c52cfcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5157e2c52cfcd) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 73.0.7

### Patch Changes

- [`624b20b711277`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/624b20b711277) -
  Keep the refreshed emoji picker's search row height stable when opening and selecting a skin tone
  behind `platform_emoji_skin_tone_blur_fix`.
- Updated dependencies

## 73.0.6

### Patch Changes

- Updated dependencies

## 73.0.5

### Patch Changes

- Updated dependencies

## 73.0.4

### Patch Changes

- [`ab72bd9e98147`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab72bd9e98147) -
  Clean up: emoji_decorative_label

## 73.0.3

### Patch Changes

- [`e54e1541aa52f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e54e1541aa52f) -
  Fix the skin-tone selector closing when focus moves between its controls or when clicking a tone
  behind `platform_emoji_skin_tone_blur_fix` when `platform_suppression_removal_fix_reactions` is
  enabled.

## 73.0.2

### Patch Changes

- Updated dependencies

## 73.0.1

### Patch Changes

- Updated dependencies

## 73.0.0

### Major Changes

- [`4119d93011e41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4119d93011e41) -
  Remove `platform_use_unicode_emojis` experiment checks and retain Twemoji images and sprites.
  Remove the experiment-only `denormaliseStandardRepresentation` export. Call
  `denormaliseServiceRepresentation` with the service representation instead. Remove the
  `emoji-id-to-emoji` entrypoint and its `emojiIdToEmoji` utility. Use the existing provider image
  or sprite representation for Twemoji rendering. Remove the Unicode representation type, renderer,
  canvas utility, and public `unicode-emoji-image` entrypoint. Remove `renderUnicodeEmojiAsImage`
  props and the Unicode type guard. Remove the editor Unicode node rendering and the `EMOJI_UNICODE`
  shared CSS class. Use provider image and sprite representations instead of Unicode
  representations. Remove the obsolete Unicode rendering props from consumers. Remove the
  feature-only `getCachedEmojiType` provider API. Use the existing provider lookup methods for cache
  or catalogue access.

### Patch Changes

- Updated dependencies

## 72.5.19

### Patch Changes

- Updated dependencies

## 72.5.18

### Patch Changes

- Updated dependencies

## 72.5.17

### Patch Changes

- Updated dependencies

## 72.5.16

### Patch Changes

- Updated dependencies

## 72.5.15

### Patch Changes

- Updated dependencies

## 72.5.14

### Patch Changes

- Updated dependencies

## 72.5.13

### Patch Changes

- Updated dependencies

## 72.5.12

### Patch Changes

- Updated dependencies

## 72.5.11

### Patch Changes

- Updated dependencies

## 72.5.10

### Patch Changes

- Updated dependencies

## 72.5.9

### Patch Changes

- Updated dependencies

## 72.5.8

### Patch Changes

- Updated dependencies

## 72.5.7

### Patch Changes

- Updated dependencies

## 72.5.6

### Patch Changes

- Updated dependencies

## 72.5.5

### Patch Changes

- Updated dependencies

## 72.5.4

### Patch Changes

- Updated dependencies

## 72.5.3

### Patch Changes

- Updated dependencies

## 72.5.2

### Patch Changes

- Updated dependencies

## 72.5.1

### Patch Changes

- Updated dependencies

## 72.5.0

### Minor Changes

- [`ef6d325af58d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef6d325af58d6) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 72.4.36

### Patch Changes

- Updated dependencies

## 72.4.35

### Patch Changes

- Updated dependencies

## 72.4.34

### Patch Changes

- [`b94ae37dcc0f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b94ae37dcc0f8) -
  Cleanup `experiment` `tef_fix_a11y_keyboard_control_emoji_picker`. The emoji picker now always
  moves initial keyboard focus to the active category instead of autofocusing the search field.
- Updated dependencies

## 72.4.33

### Patch Changes

- [`8883a41b1e85a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8883a41b1e85a) -
  Remove the `platform_emoji_keep_picker_open_on_upload` gate. Keep the emoji picker open during
  upload actions.
- Updated dependencies

## 72.4.32

### Patch Changes

- Updated dependencies

## 72.4.31

### Patch Changes

- Updated dependencies

## 72.4.30

### Patch Changes

- Updated dependencies

## 72.4.29

### Patch Changes

- Updated dependencies

## 72.4.28

### Patch Changes

- Updated dependencies

## 72.4.27

### Patch Changes

- Updated dependencies

## 72.4.26

### Patch Changes

- Updated dependencies

## 72.4.25

### Patch Changes

- Updated dependencies

## 72.4.24

### Patch Changes

- Updated dependencies

## 72.4.23

### Patch Changes

- Updated dependencies

## 72.4.22

### Patch Changes

- Updated dependencies

## 72.4.21

### Patch Changes

- Updated dependencies

## 72.4.20

### Patch Changes

- Updated dependencies

## 72.4.19

### Patch Changes

- Updated dependencies

## 72.4.18

### Patch Changes

- Updated dependencies

## 72.4.17

### Patch Changes

- Updated dependencies

## 72.4.16

### Patch Changes

- Updated dependencies

## 72.4.15

### Patch Changes

- Updated dependencies

## 72.4.14

### Patch Changes

- Updated dependencies

## 72.4.13

### Patch Changes

- [`c03298c2e2f68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c03298c2e2f68) -
  Cleanup `experiment` `platform_emoji_fetch_in_effect`. `ResourcedEmoji` now always fetches its
  emoji from a layout effect instead of during render, so only committed renders fetch and discarded
  renders (for example a pass that suspends) no longer trigger emoji provider lookups.

## 72.4.12

### Patch Changes

- [`8dc7c24a6415f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8dc7c24a6415f) -
  Add gating for Canvas emojis
- Updated dependencies

## 72.4.11

### Patch Changes

- Updated dependencies

## 72.4.10

### Patch Changes

- Updated dependencies

## 72.4.9

### Patch Changes

- Updated dependencies

## 72.4.8

### Patch Changes

- [`2d3ba49ee9cfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d3ba49ee9cfc) -
  Add platform_bitbucket_fix_shortname_and_ordering for gating user ID rollout
- Updated dependencies

## 72.4.7

### Patch Changes

- Updated dependencies

## 72.4.6

### Patch Changes

- Updated dependencies

## 72.4.5

### Patch Changes

- Updated dependencies

## 72.4.4

### Patch Changes

- Updated dependencies

## 72.4.3

### Patch Changes

- Updated dependencies

## 72.4.2

### Patch Changes

- Updated dependencies

## 72.4.1

### Patch Changes

- Updated dependencies

## 72.4.0

### Minor Changes

- [`e909670f087d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e909670f087d4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 72.3.18

### Patch Changes

- Updated dependencies

## 72.3.17

### Patch Changes

- Updated dependencies

## 72.3.16

### Patch Changes

- Updated dependencies

## 72.3.15

### Patch Changes

- Updated dependencies

## 72.3.14

### Patch Changes

- Updated dependencies

## 72.3.13

### Patch Changes

- Updated dependencies

## 72.3.12

### Patch Changes

- Updated dependencies

## 72.3.11

### Patch Changes

- Updated dependencies

## 72.3.10

### Patch Changes

- [`590c70ad5d166`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/590c70ad5d166) -
  Behind the `platform_emoji_fetch_in_effect` experiment, `ResourcedEmoji` resolves its emoji from a
  layout effect instead of a `useMemo` that ran during render. A render React discards (for example
  a pass that suspends) no longer creates a fetch whose promise callbacks set state and schedule
  another render. With the experiment off the fetch still happens during render as before.

## 72.3.9

### Patch Changes

- Updated dependencies

## 72.3.8

### Patch Changes

- Updated dependencies

## 72.3.7

### Patch Changes

- Updated dependencies

## 72.3.6

### Patch Changes

- Updated dependencies

## 72.3.5

### Patch Changes

- Updated dependencies

## 72.3.4

### Patch Changes

- Updated dependencies

## 72.3.3

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.
- Updated dependencies

## 72.3.2

### Patch Changes

- Updated dependencies

## 72.3.1

### Patch Changes

- Updated dependencies

## 72.3.0

### Minor Changes

- [`61008cdfc8e14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61008cdfc8e14) -
  Added optional `isDecorative?: boolean` prop behind the `emoji_decorative_label` feature gate.
  When set to `true`, the emoji is treated as a decorative image (removes its accessible label) so
  it does not add noise for screen-reader users.

## 72.2.8

### Patch Changes

- [`c53eca7e4a2bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c53eca7e4a2bf) -
  Cleanup feature gate `add_emoji_media_size_to_media_file_upload_request`. Emoji media uploads now
  always send file size information in the media file upload request.
- [`5598b12df2212`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5598b12df2212) -
  Add feature gate platform_teamoji_26_refresh_emoji_picker_user_id for teamoji changes - by
  atlassianAccountId, for evaluation from non-tenanted products
- Updated dependencies

## 72.2.7

### Patch Changes

- [`0927c3666c010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0927c3666c010) -
  Upgrade `uuid` from `3.x` to `11.1.1` to remediate GHSA-w5hq-g745-h8pq / SNYK-JS-UUID-16133035.

  `uuid@11` removed the deep subpath exports (`uuid/v4`, `uuid/v1`, `uuid/v5`) and the default
  export, so all internal call sites were migrated to named imports:

  ```diff
  -import uuid from 'uuid/v4';
  +import { v4 as uuid } from 'uuid';

  -import uuid from 'uuid';
  +import { v4 as uuid } from 'uuid';
  ```

  With the exception of `@atlassian/integrations` (below), this is an internal implementation change
  only - no public API, export, or entrypoint changed. UUID generation behaviour is unchanged
  (`uuid@3`'s default export was already `v4`).

  `@atlassian/integrations` declares `uuid` as a peer dependency, so its declared range moved from
  `^3.1.0` to `^11.1.1`. That is a peer dependency declaration change, hence `minor` rather than
  `patch` for that package.

  The following `platform/packages/ai-mate` packages were also touched, but are all `private: true`
  and so are intentionally not listed in the frontmatter above:
  - `@atlassian/csm-assistance-service` - bumped its explicit `uuid` dependency from `npm:^9.0.0` to
    `npm:^11.1.1` (`9.0.1` is also within the advisory's affected range).
  - `@atlassian/csm-guidance-config` - example helper only, migrated to the named `uuid` import.
  - `@atlassian/csm-ui-components` - example helper only, migrated to the named `uuid` import.

- Updated dependencies

## 72.2.6

### Patch Changes

- Updated dependencies

## 72.2.5

### Patch Changes

- Updated dependencies

## 72.2.4

### Patch Changes

- Updated dependencies

## 72.2.3

### Patch Changes

- Updated dependencies

## 72.2.2

### Patch Changes

- Updated dependencies

## 72.2.1

### Patch Changes

- Updated dependencies

## 72.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 72.1.11

### Patch Changes

- Updated dependencies

## 72.1.10

### Patch Changes

- Updated dependencies

## 72.1.9

### Patch Changes

- Updated dependencies

## 72.1.8

### Patch Changes

- Updated dependencies

## 72.1.7

### Patch Changes

- Updated dependencies

## 72.1.6

### Patch Changes

- Updated dependencies

## 72.1.5

### Patch Changes

- Updated dependencies

## 72.1.4

### Patch Changes

- Updated dependencies

## 72.1.3

### Patch Changes

- Updated dependencies

## 72.1.2

### Patch Changes

- Updated dependencies

## 72.1.1

### Patch Changes

- Updated dependencies

## 72.1.0

### Minor Changes

- [`67cb56528e699`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67cb56528e699) -
  Add emojiProviderLookupOrder as an optional override for the shortName-only emoji lookup priority

### Patch Changes

- Updated dependencies

## 72.0.9

### Patch Changes

- Updated dependencies

## 72.0.8

### Patch Changes

- Updated dependencies

## 72.0.7

### Patch Changes

- Updated dependencies

## 72.0.6

### Patch Changes

- Updated dependencies

## 72.0.5

### Patch Changes

- [`955d1bbed0d78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/955d1bbed0d78) -
  Cleaned up platform_index_emoji_just_in_time which has been enabled in Jira and Confluence for
  over a year
- Updated dependencies

## 72.0.4

### Patch Changes

- Updated dependencies

## 72.0.3

### Patch Changes

- Updated dependencies

## 72.0.2

### Patch Changes

- Updated dependencies

## 72.0.1

### Patch Changes

- Updated dependencies

## 72.0.0

### Major Changes

- [`f48e83877558c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f48e83877558c) -
  Apply Volt multi-export standards via `volt-migrate-package`. `@atlaskit/emoji` already resolved
  its subpaths directly to `./src/*`, so the `exports` map is **unchanged** — all 35 public subpaths
  keep their existing targets. What changed is the module layout: multi-export modules were split so
  each shippable module owns a single export (around 140 new modules), with `@deprecated`
  compatibility re-exports left behind on the original module.

  ### Breaking — exports removed from two public subpaths

  Most split-out symbols kept a deprecated re-export on their original module, so they remain
  importable from the same subpath. Four did not:
  - `@atlaskit/emoji/emoji` no longer exports **`SpriteEmoji`**, **`UnicodeEmoji`**, or
    **`ImageEmoji`**. They now live in
    `./src/components/common/{SpriteEmoji,UnicodeEmoji,ImageEmoji}.tsx`, which are not in the
    `exports` map, so they are no longer reachable from the package at all. The default export
    (`Emoji`), `Props`, and `EmojiNodeWrapper` are unaffected, and `unicodeEmojiCanvasSize` is newly
    exported from this subpath.
  - `@atlaskit/emoji/usage-frequency-tracker` no longer exports the **`Gateway`** class. It now
    lives in `./src/api/internal/UsageFrequencyTracker`'s sibling `./Gateway` module, which is not
    in the `exports` map. `UsageFrequencyTracker` itself is unaffected.

  ### Everything else is import-compatible

  Symbols that moved out of `EmojiPicker`, `EmojiUploader`, `EmojiTypeAheadItem`, `analytics`,
  `EmojiUtils`, and `samplingUfo` are still re-exported from their original subpath, now marked
  `@deprecated` with the import to use instead:

  ```ts
  // Still valid — no change required, but deprecated
  import { emojiPickerLoader } from '@atlaskit/emoji/emoji-picker';
  ```

  Several subpaths also expose additional symbols as a result of the split — for example
  `createEvent`, `extractCommonAttributes`, `getSkinTone`, and `skinTones` from `./analytics`, and
  `calculateScale` and `denormaliseStandardRepresentation` from `./emoji-utils`.

  ### Why this is a major

  Consumers that `jest.mock()` one of these subpaths, or that relied on a module having a single
  implementation instance, may observe changed resolution now that implementations live in their own
  modules — in addition to the removals above.

## 71.17.1

### Patch Changes

- Updated dependencies

## 71.17.0

### Minor Changes

- [`a32f36ef87959`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a32f36ef87959) -
  Gated behind `add_emoji_media_size_to_media_file_upload_request`, switches emoji upload to use
  media client uploadExternal function.

### Patch Changes

- Updated dependencies

## 71.16.4

### Patch Changes

- [`e115e358fd590`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e115e358fd590) -
  Retain onMouseLeave effect for updated emoji picker
- Updated dependencies

## 71.16.3

### Patch Changes

- [`6274e251b8398`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6274e251b8398) -
  Clean up the `cache_emoji_loader_for_the_same_config` feature gate. `EmojiLoader` now always
  shares a single in-flight/resolved load promise between loaders created for the same config url,
  instead of refetching per loader.

  The cache is skipped in test environments (Jest, and automated browsers such as Playwright), so it
  cannot leak responses between test cases that share a provider url.

## 71.16.2

### Patch Changes

- Updated dependencies

## 71.16.1

### Patch Changes

- Updated dependencies

## 71.16.0

### Minor Changes

- [`ef1f56f6c307e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef1f56f6c307e) -
  Gated behind `add_emoji_media_size_to_media_file_upload_request`, emoji uploads pass file size to
  media upload requests when enabled.

## 71.15.18

### Patch Changes

- Updated dependencies

## 71.15.17

### Patch Changes

- Updated dependencies

## 71.15.16

### Patch Changes

- Updated dependencies

## 71.15.15

### Patch Changes

- Updated dependencies

## 71.15.14

### Patch Changes

- Updated dependencies

## 71.15.13

### Patch Changes

- [`d95e6444df894`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d95e6444df894) -
  Cleanup feature gate `platform_a11y_fixes_reaction_emoji`
- Updated dependencies

## 71.15.12

### Patch Changes

- [`2b6d25f854593`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b6d25f854593) -
  Remove legacy ReactDOM.render/hydrate/unmountComponentAtNode usage from non-production code
  (tests, demo entries, VR fixtures) as part of the React 19 migration
- Updated dependencies

## 71.15.11

### Patch Changes

- Updated dependencies

## 71.15.10

### Patch Changes

- Updated dependencies

## 71.15.9

### Patch Changes

- [`8442d3ac8c58b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8442d3ac8c58b) -
  Migrate ReactDOM.render/unmountComponentAtNode in Popup to createRoot/root.unmount() behind the
  nike_r19_render_unmount feature gate, as part of the React 19 migration
- Updated dependencies

## 71.15.8

### Patch Changes

- Updated dependencies

## 71.15.7

### Patch Changes

- Updated dependencies

## 71.15.6

### Patch Changes

- Updated dependencies

## 71.15.5

### Patch Changes

- Updated dependencies

## 71.15.4

### Patch Changes

- Updated dependencies

## 71.15.3

### Patch Changes

- [`4cdc1e5d68e9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cdc1e5d68e9e) -
  Clean up platform_emoji_a11y_category_heading feature gate.
- Updated dependencies

## 71.15.2

### Patch Changes

- Updated dependencies

## 71.15.1

### Patch Changes

- [`dd9429468d1d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd9429468d1d0) -
  Clean up platform_emoji_grid_presentation FG

## 71.15.0

### Minor Changes

- [`7d37c14edffa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d37c14edffa7) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`22c03f298a7de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c03f298a7de) -
  Add an optional promise cache to `EmojiLoader`, keyed by the request URL, so that loaders created
  for the same provider config reuse a single in-flight/resolved request instead of refetching.
  Gated behind the `cache_emoji_loader_for_the_same_config` feature flag; behaviour is unchanged
  when the flag is off.

## 71.14.0

### Minor Changes

- [`a86fac88f3a5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a86fac88f3a5e) -
  Use lazy-loaded VanillaTooltip for emoji tooltips in the editor and render an ADS Tooltip
  positioned above the emoji in the emoji element, gated behind the
  platform_editor_emoji_hover_show_tooltip experiment.

### Patch Changes

- Updated dependencies

## 71.13.3

### Patch Changes

- Updated dependencies

## 71.13.2

### Patch Changes

- Updated dependencies

## 71.13.1

### Patch Changes

- [`6177789741cb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6177789741cb4) -
  Correct emoji picker initial focus

## 71.13.0

### Minor Changes

- [`5228612e884f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5228612e884f4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 71.12.0

### Minor Changes

- [`d68d46361e5c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d68d46361e5c5) -
  Send the new `emoji` image generation theme to the Confluence header image backend for Create
  emoji with Rovo instead of prepending emoji-style instructions to the prompt.

## 71.11.3

### Patch Changes

- [`22bc749d89dc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22bc749d89dc9) -
  Clean up platform_change_emoji_button_label FG and avoid unsupported ARIA attributes on editor
  emoji nodes Stabilize renderer integration tests for smart cards, heading anchors, and table
  triple-click selection

## 71.11.2

### Patch Changes

- Updated dependencies

## 71.11.1

### Patch Changes

- [`79c6e92d799d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79c6e92d799d3) -
  [ux] A11Y-31084: Expose the emoji picker grid as an accessible list

  Behind the `platform_a11y_fixes_emoji_picker_list` experiment, the emoji picker's scrollable grid
  is exposed to assistive technology as a single list: the scroll container becomes `role="list"`
  and each emoji is a `role="listitem"` (`<li>`), so screen readers announce the list and its items
  instead of a grid. The virtualizer is left intact. Also registers the experiment in the editor
  experiments config so it can be resolved via `expValEqualsNoExposure`.

- Updated dependencies

## 71.11.0

### Minor Changes

- [`30f196e640e18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30f196e640e18) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 71.10.0

### Minor Changes

- [`7da4b354a3633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7da4b354a3633) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 71.9.11

### Patch Changes

- Updated dependencies

## 71.9.10

### Patch Changes

- Updated dependencies

## 71.9.9

### Patch Changes

- Updated dependencies

## 71.9.8

### Patch Changes

- [`2ec64503b032d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ec64503b032d) -
  Add teamoji parameter when fetching Atlassian emoji metadata
- Updated dependencies

## 71.9.7

### Patch Changes

- Updated dependencies

## 71.9.6

### Patch Changes

- Updated dependencies

## 71.9.5

### Patch Changes

- [`0660101e568e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0660101e568e0) -
  [ux] Use Twemoji for regional indicators.

## 71.9.4

### Patch Changes

- Updated dependencies

## 71.9.3

### Patch Changes

- Updated dependencies

## 71.9.2

### Patch Changes

- [`7c2b0276e2e68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c2b0276e2e68) -
  Render custom emojis with empty IDs using tokenized media URLs
- Updated dependencies

## 71.9.1

### Patch Changes

- [`e34ab4888aee6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e34ab4888aee6) -
  Update the emoji picker virtual list scroll container role to presentation.
- Updated dependencies

## 71.9.0

### Minor Changes

- [`607477c5d6aae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/607477c5d6aae) -
  EDITOR-7032 Remove the implementation of using VanillaTooltip for emoji tooltips

### Patch Changes

- Updated dependencies

## 71.8.1

### Patch Changes

- Updated dependencies

## 71.8.0

### Minor Changes

- [`4b929c7feb46b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b929c7feb46b) -
  Add support for ignoring the emoji SSR wrapper when rendering resourced emojis.

## 71.7.9

### Patch Changes

- Updated dependencies

## 71.7.8

### Patch Changes

- [`ca797600724c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca797600724c6) -
  Increase emoji picker height when dropzone (preview) upload errors are shown
- Updated dependencies

## 71.7.7

### Patch Changes

- Updated dependencies

## 71.7.6

### Patch Changes

- Updated dependencies

## 71.7.5

### Patch Changes

- [`2e769066c051f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e769066c051f) -
  Stop propagation to stop Add emoji click closing picker
- [`400e0ad47f25f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/400e0ad47f25f) -
  Do not close picker on cancel/delete emoji in post update
- Updated dependencies

## 71.7.4

### Patch Changes

- [`eaa674ef4c640`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eaa674ef4c640) -
  The popup for productivity color picker should render relative to, and move with picker
- Updated dependencies

## 71.7.3

### Patch Changes

- [`f294eca9448a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f294eca9448a6) -
  If emoji upload is disabled, retain previously selected emoji in preview

## 71.7.2

### Patch Changes

- [`209d9185455f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/209d9185455f8) -
  Ensure Atlassian emoji category lookups include new backend metadata format
- Updated dependencies

## 71.7.1

### Patch Changes

- [`b50b33c7445ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b50b33c7445ff) -
  Cleanup feature gate `increase-emoji-client-upload-timeout`. The emoji client upload timeout is
  now permanently set to 30 seconds.
- Updated dependencies

## 71.7.0

### Minor Changes

- [`cdddb84518902`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdddb84518902) -
  Add a "Create an emoji with Rovo" section to the emoji picker's "Add your own emoji" flow, behind
  the `confluence_ai_generated_emojis` experiment.

  When enabled (and a page `contentId` is supplied), a description input + generate button appear
  above the Emoji name field. Generating produces an emoji-style image via the Confluence header
  image backend (Gemini 2.5 Flash Image, 1:1 aspect ratio). The generated image flows into the
  existing upload form — reusing the same preview, Emoji name field (auto-populated with a slugified
  shortname) and "Add emoji" button — and is uploaded through the existing `SiteEmojiResource` path.
  - New optional `EmojiPicker` `contentId` prop threads the current page content id down to enable
    the AI section.
  - New analytics events for AI emoji generation (started/completed/failed).
  - Register the `confluence_ai_generated_emojis` experiment in `@atlaskit/tmp-editor-statsig` so it
    can be checked via `expValEquals`.

  When the experiment is off (or no `contentId` is supplied), only the existing manual upload flow
  is shown.

### Patch Changes

- Updated dependencies

## 71.6.6

### Patch Changes

- Updated dependencies

## 71.6.5

### Patch Changes

- Updated dependencies

## 71.6.4

### Patch Changes

- Updated dependencies

## 71.6.3

### Patch Changes

- [`25f3fd2950876`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25f3fd2950876) -
  Position emoji popups correctly when the page is scrolled
- Updated dependencies

## 71.6.2

### Patch Changes

- Updated dependencies

## 71.6.1

### Patch Changes

- [`ad79f1670a54c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad79f1670a54c) -
  Persist productivity emoji colour selection
- [`85dc85818cf2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85dc85818cf2d) -
  Use empty refresh emoji picker footer space for the scrollable emoji list
- Updated dependencies

## 71.6.0

### Minor Changes

- [`6d48bbf99477b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d48bbf99477b) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 71.5.5

### Patch Changes

- [`1388b698b0ad1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1388b698b0ad1) -
  Add a public entry point for rendering unicode emoji to image URLs.

## 71.5.4

### Patch Changes

- Updated dependencies

## 71.5.3

### Patch Changes

- [`2b14e887d34d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b14e887d34d1) -
  Do not collapse emoji picker on color selected

## 71.5.2

### Patch Changes

- Updated dependencies

## 71.5.1

### Patch Changes

- [`488ec8f5b8696`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/488ec8f5b8696) -
  Show the productivity emoji colour picker around productivity-related Atlassian subcategories
- Updated dependencies

## 71.5.0

### Minor Changes

- [`14bcafd107387`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14bcafd107387) -
  Breaking backend changes to metadata needs category guard

## 71.4.7

### Patch Changes

- [`4befa130b45ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4befa130b45ff) -
  Read refresh emoji picker experiment values directly through FeatureGates.

## 71.4.6

### Patch Changes

- Updated dependencies

## 71.4.5

### Patch Changes

- [`3d5270635bf55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d5270635bf55) -
  Select color should not close picker on some pages
- [`4cb7dec82c494`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cb7dec82c494) -
  Place emoji tooltip above the emoji renderer by setting position to top
- Updated dependencies

## 71.4.4

### Patch Changes

- [`e3db0f49354a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3db0f49354a5) -
  Use Twemoji for flag emoji and apply Unicode 14 emoji presentation selectors for native emoji
  rendering.
- [`ff291d024e356`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff291d024e356) -
  EDITOR-7032 Show emoji shortName (with fallback to name) in tooltip on hover renderer
- Updated dependencies

## 71.4.3

### Patch Changes

- [`af94e11b48eff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af94e11b48eff) -
  Use expval for evaluating experiment
- Updated dependencies

## 71.4.2

### Patch Changes

- [`05b9f7b19ddba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05b9f7b19ddba) -
  Use the platform_use_unicode_emojis experiment for native Unicode emoji rendering.
- Updated dependencies

## 71.4.1

### Patch Changes

- [`9a7ca4cefe634`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a7ca4cefe634) -
  Use the platform_use_unicode_emojis experiment for native Unicode emoji rendering.
- [`2a3076a890d07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a3076a890d07) -
  Fix unicode emoji image rendering so generated unicode images do not fall back to alt image
  representations at large sizes.
- Updated dependencies

## 71.4.0

### Minor Changes

- [`404be770a2ccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/404be770a2ccf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`9e5de3ca1a915`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e5de3ca1a915) -
  Increase z-index of the popup for color picker
- [`2690a770de7bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2690a770de7bf) -
  Do not focus the added emoji after uploading new emoji
- Updated dependencies

## 71.3.3

### Patch Changes

- [`65b9427ab9649`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65b9427ab9649) -
  Increase border radius of tone picker to match search input

## 71.3.2

### Patch Changes

- [`7e7dc2539db50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e7dc2539db50) -
  Persist colour choice + do not have focus on button after select, do not have focus on selected
  colour
- Updated dependencies

## 71.3.1

### Patch Changes

- [`26dff0be3275b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26dff0be3275b) -
  Search for Atlassian emojis based on keywords

## 71.3.0

### Minor Changes

- [`e0513f0b5178e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0513f0b5178e) -
  Drag and drop will still work with native file explorer overlap

## 71.2.2

### Patch Changes

- [`deb7c88f3baed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/deb7c88f3baed) -
  Update unicode emoji sizing so renderer typography can control text emoji scale.
- Updated dependencies

## 71.2.1

### Patch Changes

- [`6fbfacbeddc94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fbfacbeddc94) -
  Ensure scroll to Your uploads on clicking uploads category
- Updated dependencies

## 71.2.0

### Minor Changes

- [`5bf738fb98422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5bf738fb98422) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`0d9015ca0190a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d9015ca0190a) -
  When uploading file for emoji use the filename by default if name is empty
- Updated dependencies

## 71.1.1

### Patch Changes

- Updated dependencies

## 71.1.0

### Minor Changes

- [`1abdd6ae1f4aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1abdd6ae1f4aa) -
  Add renderUnicodeEmojiAsImage prop to render unicode emojis as images via OffscreenCanvas, with
  override to text as alternative

## 71.0.1

### Patch Changes

- [`371b9fd7ee6fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/371b9fd7ee6fb) -
  Colour instead of skin tone picker when it is Atlassian emojis
- Updated dependencies

## 71.0.0

### Major Changes

- [`f2dc9097319f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2dc9097319f0) - ###
  Dropped support for _legacy_ Typescript 4 types. **Typescript 5 is now the new minimum**.

  Removes the `typesVersions` property and `dist/types-ts4.5` directory from the dist.

  Types are now exclusively via the `"types": "dist/types/index.d.ts"` property.

  ```diff
  - "typesVersions": {
  -    ">=4.5 <4.9": {
  -        "*": [
  -            "dist/types-ts4.5/*",
  -            "dist/types-ts4.5/index.d.ts"
  -        ]
  -    }
  - },
  ```

### Patch Changes

- Updated dependencies

## 70.17.10

### Patch Changes

- Updated dependencies

## 70.17.9

### Patch Changes

- Updated dependencies

## 70.17.8

### Patch Changes

- Updated dependencies

## 70.17.7

### Patch Changes

- Updated dependencies

## 70.17.6

### Patch Changes

- Updated dependencies

## 70.17.5

### Patch Changes

- Updated dependencies

## 70.17.4

### Patch Changes

- Updated dependencies

## 70.17.3

### Patch Changes

- Updated dependencies

## 70.17.2

### Patch Changes

- Updated dependencies

## 70.17.1

### Patch Changes

- [`0f549097540b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f549097540b7) -
  Fix Unicode emoji rendering for standard emoji skin tone variations.

## 70.17.0

### Minor Changes

- [`074057d77ce64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/074057d77ce64) -
  Display Atlassian emoji subcategories

### Patch Changes

- [`5dd8cc218e393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd8cc218e393) -
  Release packages affected by an issue blocking you from installing <@compiled>/react due to a yarn
  patch.
- Updated dependencies

## 70.16.6

### Patch Changes

- Updated dependencies

## 70.16.5

### Patch Changes

- Updated dependencies

## 70.16.4

### Patch Changes

- [`e0b7a42f5faaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0b7a42f5faaa) -
  Round picker top corners.
- Updated dependencies

## 70.16.3

### Patch Changes

- Updated dependencies

## 70.16.2

### Patch Changes

- [`3480b659bfe0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3480b659bfe0a) -
  CEPS-7849: Add the Atlassian icon to emoji picker categories.

## 70.16.1

### Patch Changes

- [`0cc0348368042`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc0348368042) -
  Update Atlassian emoji types to include color, color group data, subcategories + hidden properties

## 70.16.0

### Minor Changes

- [`7632f5a6d78a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7632f5a6d78a3) -
  [ux] Adds automatically generated emojis to the Create with Rovo flow. These are based on the
  user's CWR content.

## 70.15.3

### Patch Changes

- [`53b0462fc49f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53b0462fc49f7) -
  Swap FG usage to an experiment

## 70.15.2

### Patch Changes

- Updated dependencies

## 70.15.1

### Patch Changes

- [`9cf3c68ce80d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cf3c68ce80d0) -
  Clean up platform_no_noninteractive_emojis_reactions FG
- Updated dependencies

## 70.15.0

### Minor Changes

- [`d35341f95a68e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d35341f95a68e) -
  The label for the change emoji button includes emoji shortname

## 70.14.3

### Patch Changes

- Updated dependencies

## 70.14.2

### Patch Changes

- Updated dependencies

## 70.14.1

### Patch Changes

- Updated dependencies

## 70.14.0

### Minor Changes

- [`a7e9e78cab75f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7e9e78cab75f) -
  Prevent native page file drops behind the emoji upload chooser
- [`6dbd7e73b32c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dbd7e73b32c7) -
  Update empty state for search results in emoji picker

## 70.13.0

### Minor Changes

- [`81637ec91afd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81637ec91afd1) -
  Represent standard emojis as native Unicode characters instead of images. Updates
  EmojiNodeDataProvider to support Unicode representations.

## 70.12.0

### Minor Changes

- [`5048d8b2e4dea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5048d8b2e4dea) -
  Revert emoji empty state changes due to resolution issues

## 70.11.2

### Patch Changes

- [`73c9a0824c93e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c9a0824c93e) -
  Add a new empty state for no results in emoji picker

## 70.11.1

### Patch Changes

- [`f9457ee7bd8fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9457ee7bd8fc) -
  Add file type validation to emoji picker.
- Updated dependencies

## 70.11.0

### Minor Changes

- [`447e1bfc88d10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/447e1bfc88d10) -
  Add UnicodeEmoji component for rendering emojis using Unicode representation. Update
  EmojiNodeWrapper to support unicode type. Add fitToHeight support to EmojiPreviewComponent,
  EmojiRadioButton, TonePreviewButton, and EmojiPickerEmojiRow.

### Patch Changes

- Updated dependencies

## 70.10.14

### Patch Changes

- [`634702b5ec206`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/634702b5ec206) -
  Fix missing unorder list mark-up

## 70.10.13

### Patch Changes

- [`87d80420e93ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d80420e93ce) -
  Update the emoji delete button icon styling.
- Updated dependencies

## 70.10.12

### Patch Changes

- [`93fae868945b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93fae868945b0) -
  Fix accessibility - inaccessible skin tones from keyboard navigation
- Updated dependencies

## 70.10.11

### Patch Changes

- [`2a75c1be2244e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a75c1be2244e) -
  Removed usage of @atlaskit/elements-test-helpers from tests
- Updated dependencies

## 70.10.10

### Patch Changes

- Updated dependencies

## 70.10.9

### Patch Changes

- [`d4f4c5fc7110e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4f4c5fc7110e) -
  Do not announce layout table for screen reader in emoji picker dialog
- Updated dependencies

## 70.10.8

### Patch Changes

- [`13de78223addf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13de78223addf) -
  Add a feature-gated fix to keep the emoji picker open when opening custom emoji upload from picker
  actions.

## 70.10.7

### Patch Changes

- Updated dependencies

## 70.10.6

### Patch Changes

- [`95ba1db6aa5f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95ba1db6aa5f7) -
  Use findByEmojiId with retry for shortName-only lookups and render native unicode characters for
  STANDARD emojis behind platform_twemoji_removal_unicode_emojis feature gate
- Updated dependencies

## 70.10.5

### Patch Changes

- [`1bfdb5118d1c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bfdb5118d1c7) -
  Delete emoji screen fix scroll component at bottom
- Updated dependencies

## 70.10.4

### Patch Changes

- [`c5b9254ad3e07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5b9254ad3e07) -
  The upload emoji picker copy is updated to reflect new drag and drop functionality
- Updated dependencies

## 70.10.3

### Patch Changes

- [`3bdfab536342f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bdfab536342f) -
  Updated the delete emoji screen to match the upload emoji screen
- Updated dependencies

## 70.10.2

### Patch Changes

- [`0ad23a9827f5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ad23a9827f5d) -
  Updated the delete emoji screen to match the upload emoji screen

## 70.10.1

### Patch Changes

- Updated dependencies

## 70.10.0

### Minor Changes

- [`80d8df1d8b42a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80d8df1d8b42a) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 70.9.2

### Patch Changes

- [`272f9e5d477db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/272f9e5d477db) -
  Fix accessibility: render emoji picker category headings (e.g. "Search results") as semantic
  `<h2>` elements instead of `<div>` elements, so screen reader users can navigate and understand
  the picker's content structure (WCAG 1.3.1, 2.4.6).
- [`50bf488a08bf3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50bf488a08bf3) -
  Drag and drop for emoji upload will disable drag and drop on page content
- Updated dependencies

## 70.9.1

### Patch Changes

- Updated dependencies

## 70.9.0

### Minor Changes

- [`54ec962646a89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54ec962646a89) -
  Close upload emoji on category selected + hide selected category on upload emoji open

## 70.8.0

### Minor Changes

- [`7bcc8a1cb49b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bcc8a1cb49b5) -
  Add unicode + emoji utilities

## 70.7.2

### Patch Changes

- Updated dependencies

## 70.7.1

### Patch Changes

- [`bb3fe71598a5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb3fe71598a5f) -
  migrate emoji styles from emotion to compiled
- Updated dependencies

## 70.7.0

### Minor Changes

- [`084c9f4eca75d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/084c9f4eca75d) -
  Updated error states + new error state for adding duplicate emoji name

### Patch Changes

- [`8d79e063b3073`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d79e063b3073) -
  update stargate routing for emoji routes
- Updated dependencies

## 70.6.2

### Patch Changes

- Updated dependencies

## 70.6.1

### Patch Changes

- Updated dependencies

## 70.6.0

### Minor Changes

- [`0ed6bb96033a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ed6bb96033a5) -
  Updated emoji upload experience - add dropzone for upload, full screen, updated user flow

## 70.5.2

### Patch Changes

- Updated dependencies

## 70.5.1

### Patch Changes

- [`26c5d3ffcad6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26c5d3ffcad6a) -
  Update copy on Add Emoji button + icon
- Updated dependencies

## 70.5.0

### Minor Changes

- [`148bfe97e9f62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/148bfe97e9f62) -
  Teamoji emoji picker design refresh (final)

## 70.4.2

### Patch Changes

- Updated dependencies

## 70.4.1

### Patch Changes

- [`c4804f9e7bdaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4804f9e7bdaf) -
  Update add emoji icon to use add emoji icon
- Updated dependencies

## 70.4.0

### Minor Changes

- [`f715c95dbc725`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f715c95dbc725) -
  Update the emoji category picker for new styling

## 70.3.4

### Patch Changes

- Updated dependencies

## 70.3.3

### Patch Changes

- Updated dependencies

## 70.3.2

### Patch Changes

- Updated dependencies

## 70.3.1

### Patch Changes

- [`79ba3fc378726`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79ba3fc378726) -
  A11y fixes
- Updated dependencies

## 70.3.0

### Minor Changes

- [`77a59d5fe3db0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77a59d5fe3db0) -
  Add `getCachedEmojiType` optional method to `EmojiProvider` interface and implement it in
  `EmojiResource` as a synchronous cache read (no network requests). Add `emojiIdToEmoji` shared
  utility for converting hyphen-separated hex emoji IDs to Unicode strings (handles ZWJ sequences,
  skin tone modifiers, flag sequences, keycap sequences, and variation selectors). Register
  `platform_twemoji_removal_unicode_emojis` feature flag.

### Patch Changes

- Updated dependencies

## 70.2.8

### Patch Changes

- Updated dependencies

## 70.2.7

### Patch Changes

- Updated dependencies

## 70.2.6

### Patch Changes

- Updated dependencies

## 70.2.5

### Patch Changes

- Updated dependencies

## 70.2.4

### Patch Changes

- Updated dependencies

## 70.2.3

### Patch Changes

- Updated dependencies

## 70.2.2

### Patch Changes

- Updated dependencies

## 70.2.1

### Patch Changes

- [`245a43ebad095`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/245a43ebad095) -
  [EDITOR-4550] prevent inline emojis inside smart links from scaling with fontsize
- Updated dependencies

## 70.2.0

### Minor Changes

- [`cf3379a558a4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf3379a558a4e) -
  Increase emoji upload timeout from 12 to 30 seconds

### Patch Changes

- Updated dependencies

## 70.1.3

### Patch Changes

- Updated dependencies

## 70.1.2

### Patch Changes

- Updated dependencies

## 70.1.1

### Patch Changes

- Updated dependencies

## 70.1.0

### Minor Changes

- [`9e5079cbca371`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e5079cbca371) -
  Fix accessibility issues image-alt, role-img-alt

## 70.0.1

### Patch Changes

- Updated dependencies

## 70.0.0

### Major Changes

- [`deb3d6a6498e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/deb3d6a6498e8) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 69.12.7

### Patch Changes

- Updated dependencies

## 69.12.6

### Patch Changes

- Updated dependencies

## 69.12.5

### Patch Changes

- Updated dependencies

## 69.12.4

### Patch Changes

- Updated dependencies

## 69.12.3

### Patch Changes

- [`dcc5e79fd2f9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc5e79fd2f9d) -
  Add platform_emoji_prevent_img_src_changing_all feature flag to prevent catalogue-arrival image
  swap for all surfaces that provide optimisticImageURL, independently of the existing
  platform_emoji_prevent_img_src_changing flag

## 69.12.2

### Patch Changes

- Updated dependencies

## 69.12.1

### Patch Changes

- Updated dependencies

## 69.12.0

### Minor Changes

- [`084196ae38ba0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/084196ae38ba0) -
  Fix noninteractive element interactions in emoji picker

### Patch Changes

- Updated dependencies

## 69.11.1

### Patch Changes

- Updated dependencies

## 69.11.0

### Minor Changes

- [`adc71fefc3966`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/adc71fefc3966) -
  The emoji change button used in page title should have an accessible label

### Patch Changes

- Updated dependencies

## 69.10.55

### Patch Changes

- Updated dependencies

## 69.10.54

### Patch Changes

- Updated dependencies

## 69.10.53

### Patch Changes

- Updated dependencies

## 69.10.52

### Patch Changes

- Updated dependencies

## 69.10.51

### Patch Changes

- Updated dependencies

## 69.10.50

### Patch Changes

- Updated dependencies

## 69.10.49

### Patch Changes

- Updated dependencies

## 69.10.48

### Patch Changes

- [`608c375f6f9b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/608c375f6f9b9) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 69.10.47

### Patch Changes

- Updated dependencies

## 69.10.46

### Patch Changes

- [`a592557c4d6a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a592557c4d6a1) -
  [ux] A11y Updates
- Updated dependencies

## 69.10.45

### Patch Changes

- Updated dependencies

## 69.10.44

### Patch Changes

- Updated dependencies

## 69.10.43

### Patch Changes

- Updated dependencies

## 69.10.42

### Patch Changes

- Updated dependencies

## 69.10.41

### Patch Changes

- Updated dependencies

## 69.10.40

### Patch Changes

- Updated dependencies

## 69.10.39

### Patch Changes

- Updated dependencies

## 69.10.38

### Patch Changes

- Updated dependencies

## 69.10.37

### Patch Changes

- [`da938a43a7aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da938a43a7aac) -
  Clean up feature gate platform_emoji_ssr_width_auto_allowed, permanently enabling auto width
  during SSR
- Updated dependencies

## 69.10.36

### Patch Changes

- Updated dependencies

## 69.10.35

### Patch Changes

- Updated dependencies

## 69.10.34

### Patch Changes

- Updated dependencies

## 69.10.33

### Patch Changes

- Updated dependencies

## 69.10.32

### Patch Changes

- [`cca57049325b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cca57049325b8) -
  Static elements should not be interactable, or be non-static

## 69.10.31

### Patch Changes

- [`5e648de49f54d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e648de49f54d) -
  All mouse events must also have key events for accessibility

## 69.10.30

### Patch Changes

- Updated dependencies

## 69.10.29

### Patch Changes

- Updated dependencies

## 69.10.28

### Patch Changes

- Updated dependencies

## 69.10.27

### Patch Changes

- Updated dependencies

## 69.10.26

### Patch Changes

- [`6d87d08be8526`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d87d08be8526) -
  Add dependency for a11y testing.

## 69.10.25

### Patch Changes

- Updated dependencies

## 69.10.24

### Patch Changes

- Updated dependencies

## 69.10.23

### Patch Changes

- Updated dependencies

## 69.10.22

### Patch Changes

- Updated dependencies

## 69.10.21

### Patch Changes

- Updated dependencies

## 69.10.20

### Patch Changes

- [`de02dc0a51052`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de02dc0a51052) -
  [ux] [EDITOR-4986] change default emoji size to XXXHDPI
- Updated dependencies

## 69.10.19

### Patch Changes

- Updated dependencies

## 69.10.18

### Patch Changes

- Updated dependencies

## 69.10.17

### Patch Changes

- Updated dependencies

## 69.10.16

### Patch Changes

- Updated dependencies

## 69.10.15

### Patch Changes

- Updated dependencies

## 69.10.14

### Patch Changes

- Updated dependencies

## 69.10.13

### Patch Changes

- Updated dependencies

## 69.10.12

### Patch Changes

- Updated dependencies

## 69.10.11

### Patch Changes

- Updated dependencies

## 69.10.10

### Patch Changes

- Updated dependencies

## 69.10.9

### Patch Changes

- Updated dependencies

## 69.10.8

### Patch Changes

- Updated dependencies

## 69.10.7

### Patch Changes

- Updated dependencies

## 69.10.6

### Patch Changes

- Updated dependencies

## 69.10.5

### Patch Changes

- Updated dependencies

## 69.10.4

### Patch Changes

- [`64f80db3e663a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f80db3e663a) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 69.10.3

### Patch Changes

- Updated dependencies

## 69.10.2

### Patch Changes

- Updated dependencies

## 69.10.1

### Patch Changes

- [`bdcd4b4374105`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdcd4b4374105) -
  Minor improvements to how styles are applied.
- Updated dependencies

## 69.10.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

## 69.9.6

### Patch Changes

- [`7b2a6c98563cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2a6c98563cb) -
  Icon entry point migration update

## 69.9.5

### Patch Changes

- Updated dependencies

## 69.9.4

### Patch Changes

- Updated dependencies

## 69.9.3

### Patch Changes

- [`d14ea5f60b689`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d14ea5f60b689) -
  chore: migrate platform UI & component libraries icon imports from migration paths to core
- Updated dependencies

## 69.9.2

### Patch Changes

- Updated dependencies

## 69.9.1

### Patch Changes

- Updated dependencies

## 69.9.0

### Minor Changes

- [`361f88d13201f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/361f88d13201f) -
  Removes experiment gate cc_complexit_fe_emoji_stability

### Patch Changes

- Updated dependencies

## 69.8.5

### Patch Changes

- [`89f064b9cae39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89f064b9cae39) -
  [ux] [EDITOR-2917] scale emoji placeholders in the renderer
- Updated dependencies

## 69.8.4

### Patch Changes

- Updated dependencies

## 69.8.3

### Patch Changes

- Updated dependencies

## 69.8.2

### Patch Changes

- Updated dependencies

## 69.8.1

### Patch Changes

- [`a8330c6227ed0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8330c6227ed0) -
  [ux] [EDITOR-2459] css behind an experiment gate to scale emoji sizes with text styles

## 69.8.0

### Minor Changes

- [`a8137975c5ecb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8137975c5ecb) -
  [ux] [EDITOR-2459] css behind an experiment gate to scale emoji sizes with text styles

## 69.7.2

### Patch Changes

- Updated dependencies

## 69.7.1

### Patch Changes

- [`acf73d58208f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acf73d58208f1) -
  If the optimisticImageURL is provided for the emoji page title, do not swap to the media reference
  once it is loaded

## 69.7.0

### Minor Changes

- [`fd2d25f0335ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd2d25f0335ae) -
  clean up platform_reactions_placeholder_custom_background

## 69.6.6

### Patch Changes

- Updated dependencies

## 69.6.5

### Patch Changes

- Updated dependencies

## 69.6.4

### Patch Changes

- [`fcf19235f6097`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcf19235f6097) -
  Clean up feature flag.

## 69.6.3

### Patch Changes

- Updated dependencies

## 69.6.2

### Patch Changes

- Updated dependencies

## 69.6.1

### Patch Changes

- [`4614dcddb640f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4614dcddb640f) -
  fix wrong feature gate usage for emoji width: auto gate

## 69.6.0

### Minor Changes

- [`9d77230acd685`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d77230acd685) -
  [ux] add escape key support to close emoji picker component for reactions (A11y)

### Patch Changes

- [`c46d8779440a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c46d8779440a9) -
  Use width: auto when fitToHeight is defined
- Updated dependencies

## 69.5.13

### Patch Changes

- [`39fb37c3e3fff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39fb37c3e3fff) -
  Use width: auto during SSR to prevent image distortion
- Updated dependencies

## 69.5.12

### Patch Changes

- Updated dependencies

## 69.5.11

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.

## 69.5.10

### Patch Changes

- [`411addc8f1770`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/411addc8f1770) -
  Migrate elements, search, smart-experiences, web-platform, forge, jql and bitbucket pkgs to use
  i18n NPM pkgs from Traduki
- Updated dependencies

## 69.5.9

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.

## 69.5.8

### Patch Changes

- [`f0662cd7a143e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0662cd7a143e) -
  Internal changes to how borders are applied.
- Updated dependencies

## 69.5.7

### Patch Changes

- Updated dependencies

## 69.5.6

### Patch Changes

- [`beaa6ee463aa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beaa6ee463aa8) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 69.5.5

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.

## 69.5.4

### Patch Changes

- Updated dependencies

## 69.5.3

### Patch Changes

- Updated dependencies

## 69.5.2

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 69.5.1

### Patch Changes

- Updated dependencies

## 69.5.0

### Minor Changes

- [`c79d08af8e6ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c79d08af8e6ab) -
  Added optional parameter to disable FocusLock for emoji uploader.

## 69.4.0

### Minor Changes

- [`36d69a7efe212`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36d69a7efe212) -
  [ux] add escape key support to close emoji picker component for reactions (A11y)

## 69.3.14

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 69.3.13

### Patch Changes

- [`923fbc888ce4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/923fbc888ce4d) -
  Added empty local-config.ts file to fix atlaskit builds

## 69.3.12

### Patch Changes

- Updated dependencies

## 69.3.11

### Patch Changes

- Updated dependencies

## 69.3.10

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 69.3.9

### Patch Changes

- Updated dependencies

## 69.3.8

### Patch Changes

- Updated dependencies

## 69.3.7

### Patch Changes

- [#181337](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181337)
  [`fc751d7114e3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc751d7114e3b) -
  [ux] Emoji Picker: Rename Productivity to Atlassian & productivity

## 69.3.6

### Patch Changes

- Updated dependencies

## 69.3.5

### Patch Changes

- [#178513](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178513)
  [`1641aa82d30af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1641aa82d30af) -
  [ED-27981] Cleans up react 18 emoji feature flag
- Updated dependencies

## 69.3.4

### Patch Changes

- Updated dependencies

## 69.3.3

### Patch Changes

- Updated dependencies

## 69.3.2

### Patch Changes

- Updated dependencies

## 69.3.1

### Patch Changes

- Updated dependencies

## 69.3.0

### Minor Changes

- [#165300](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165300)
  [`14a650aa14dfb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14a650aa14dfb) -
  [ux] add new optional xcss prop on EmojiPlaceholder to allow custom background colors on the
  loading skeletons for emojis. Changes the ReactionSummaryButton to use a lighter shade of grey.

## 69.2.1

### Patch Changes

- Updated dependencies

## 69.2.0

### Minor Changes

- [#152199](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152199)
  [`08298b62373b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08298b62373b8) -
  Updating scripts to explicitly use yarn start:webpack since yarn start doesn't currently support
  the --proxy flag when rspack is used as a bundler

### Patch Changes

- Updated dependencies

## 69.1.4

### Patch Changes

- Updated dependencies

## 69.1.3

### Patch Changes

- Updated dependencies

## 69.1.2

### Patch Changes

- Updated dependencies

## 69.1.1

### Patch Changes

- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.
- Updated dependencies

## 69.1.0

### Minor Changes

- [#144384](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144384)
  [`3a650f8970f01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a650f8970f01) -
  Adding emoji load callbacks to Renderer EmojiConfig

## 69.0.13

### Patch Changes

- [#142842](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142842)
  [`63265d6000c11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63265d6000c11) -
  Internal change to migrate to Compiled CSS-in-JS styling.

## 69.0.12

### Patch Changes

- [#139312](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139312)
  [`abb297a1fa59c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abb297a1fa59c) -
  Adding metadata to failed emoji rendering

## 69.0.11

### Patch Changes

- [#138298](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138298)
  [`cc7cc96e28407`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc7cc96e28407) -
  Cleans up FG to preload emoji picker, allowing it to work offline
- Updated dependencies

## 69.0.10

### Patch Changes

- [#137259](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137259)
  [`eeba53413394a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eeba53413394a) -
  Cleans up compiled css FG in emoji typeahead and uploader components

## 69.0.9

### Patch Changes

- [#137194](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137194)
  [`59fa34f3e40f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59fa34f3e40f8) -
  Cleans up compiled css FG in emoji picker components

## 69.0.8

### Patch Changes

- [#135879](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135879)
  [`2c8c823573d71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c8c823573d71) -
  Cleans up compiled css FG in emoji common components

## 69.0.7

### Patch Changes

- [#132929](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132929)
  [`17079e4180214`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17079e4180214) -
  Add FG to rollout react 18 emoji changes to Jira/BB
- Updated dependencies

## 69.0.6

### Patch Changes

- [#134347](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134347)
  [`41b8c673a02ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b8c673a02ed) -
  Import React in EmojiPicker to avoid broken CJS module

## 69.0.5

### Patch Changes

- Updated dependencies

## 69.0.4

### Patch Changes

- [#132688](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132688)
  [`2ce9c474cca2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ce9c474cca2d) -
  Updates typeahead imports to use compiled components under FG

## 69.0.3

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 69.0.2

### Patch Changes

- [#128711](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128711)
  [`57c2c77c1b992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57c2c77c1b992) -
  [ux] Migrate emoji picker components to use compiled css

## 69.0.1

### Patch Changes

- [#128142](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128142)
  [`80d503f32d7aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80d503f32d7aa) -
  Refactor emoji uploader to use compiled css in js
- [#127999](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127999)
  [`7811c66c76d10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7811c66c76d10) -
  Refactor emoji typeahead to use compiled css in js

## 69.0.0

### Major Changes

- [#127323](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127323)
  [`e448b4811b02a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e448b4811b02a) -
  [ux] Migrates styles from emotion to compiled

## 68.0.5

### Patch Changes

- [#126792](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126792)
  [`ac38e3b73e5ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac38e3b73e5ab) -
  add interactionName to Spinner

## 68.0.4

### Patch Changes

- Updated dependencies

## 68.0.3

### Patch Changes

- Updated dependencies

## 68.0.2

### Patch Changes

- Updated dependencies

## 68.0.1

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 68.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

### Patch Changes

- Updated dependencies

## 67.14.4

### Patch Changes

- [#114079](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114079)
  [`d32dc78b19302`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d32dc78b19302) -
  [ux] Re-enables emojis while offline and adds a fallback for emojis in the emoji picker if the
  image cannot be loaded
- Updated dependencies

## 67.14.3

### Patch Changes

- Updated dependencies

## 67.14.2

### Patch Changes

- Updated dependencies

## 67.14.1

### Patch Changes

- [#114380](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114380)
  [`3f0d12d18c264`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f0d12d18c264) -
  Cleanup platform_always_sample_rendered_emoji feature gate

## 67.14.0

### Minor Changes

- [#113788](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113788)
  [`532820b675878`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/532820b675878) -
  ED-26212: Preloads the emoji picker to allow it to be used offline

### Patch Changes

- Updated dependencies

## 67.13.2

### Patch Changes

- Updated dependencies

## 67.13.1

### Patch Changes

- Updated dependencies

## 67.13.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 67.12.5

### Patch Changes

- Updated dependencies

## 67.12.4

### Patch Changes

- Updated dependencies

## 67.12.3

### Patch Changes

- Updated dependencies

## 67.12.2

### Patch Changes

- [#102668](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102668)
  [`a48adfb4daa31`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a48adfb4daa31) -
  Removed feature gate for emoji puload timeout

## 67.12.1

### Patch Changes

- Updated dependencies

## 67.12.0

### Minor Changes

- [#98607](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98607)
  [`45c19397d609f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45c19397d609f) -
  add timeout for emoji uploads

## 67.11.7

### Patch Changes

- Updated dependencies

## 67.11.6

### Patch Changes

- [#179934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179934)
  [`be121b1cf4f54`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be121b1cf4f54) -
  Internal changes to typography font family style definitions.

## 67.11.5

### Patch Changes

- Updated dependencies

## 67.11.4

### Patch Changes

- [#172929](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172929)
  [`5d4cee56fe58b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d4cee56fe58b) -
  [ux] Fixes bug that can result in emoji upload not finishing.

## 67.11.3

### Patch Changes

- Updated dependencies

## 67.11.2

### Patch Changes

- Updated dependencies

## 67.11.1

### Patch Changes

- [#165681](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165681)
  [`57716f58fccef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57716f58fccef) -
  [ux] typography changes to text and heading
- Updated dependencies

## 67.11.0

### Minor Changes

- [#165604](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165604)
  [`ad82b7ebbed5f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad82b7ebbed5f) -
  Update font size to use tokens

## 67.10.0

### Minor Changes

- [#161683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161683)
  [`f3f374290027a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3f374290027a) -
  Adding en-zz locale support to elements package

## 67.9.0

### Minor Changes

- [#157680](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157680)
  [`11a7dc2c3271a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11a7dc2c3271a) -
  [ux] [A11y] Remove heading mark-up for emoji upload and remove mandatory asterisk

## 67.8.10

### Patch Changes

- Updated dependencies

## 67.8.9

### Patch Changes

- [#154815](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154815)
  [`64d0333dd6b4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64d0333dd6b4b) -
  ED-24131 Refactors internal EmojiPickerList to a functional component and remediates usages of
  UNSAFE lifecycle methods in elements/emoji

## 67.8.8

### Patch Changes

- Updated dependencies

## 67.8.7

### Patch Changes

- [`b0c0a2b36fb8e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b0c0a2b36fb8e) -
  Add a feature gate that can bypass the sampling rate of rendered emoji performance metrics for
  selected tenants, allowing better measurements for those tenants

## 67.8.6

### Patch Changes

- [#151665](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151665)
  [`959c5fa5fc8b4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/959c5fa5fc8b4) -
  Add emoji attributes to recordEmojiSelection events

## 67.8.5

### Patch Changes

- [#151016](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151016)
  [`0068e5e95e9ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0068e5e95e9ee) -
  Revert PR 149802 due to hot-112390

## 67.8.4

### Patch Changes

- [#151009](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151009)
  [`5b6829417c2e1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b6829417c2e1) -
  Ignore emoji img element in TTVC
- [#150635](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150635)
  [`a9a115fa11aa0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a9a115fa11aa0) -
  remove findDOMNode in emoji typeahead

## 67.8.3

### Patch Changes

- [#148344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148344)
  [`980b03261e807`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/980b03261e807) -
  Skipping duplicated resource id for now
- Updated dependencies

## 67.8.2

### Patch Changes

- Updated dependencies

## 67.8.1

### Patch Changes

- [#145874](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145874)
  [`eff2c975a0993`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eff2c975a0993) -
  ESS-6182 upgrade react dep

## 67.8.0

### Minor Changes

- [#144209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144209)
  [`8a016767c9e26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a016767c9e26) -
  [ux] Enable new icons behind a feature flag.

## 67.7.10

### Patch Changes

- [#141656](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141656)
  [`9210f1a8e795c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9210f1a8e795c) -
  Change alt value from shortName to name to avoid confusion for AT users

## 67.7.9

### Patch Changes

- Updated dependencies

## 67.7.8

### Patch Changes

- [#137821](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137821)
  [`f2d1d60fbb2dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2d1d60fbb2dd) -
  Feature flagged a change to allow emoji to be lazily indexed

## 67.7.7

### Patch Changes

- [#134115](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134115)
  [`bc9c5492e63b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc9c5492e63b5) -
  Reduce emoji rerender by adding useCallback

## 67.7.6

### Patch Changes

- Updated dependencies

## 67.7.5

### Patch Changes

- Updated dependencies

## 67.7.4

### Patch Changes

- Updated dependencies

## 67.7.3

### Patch Changes

- Updated dependencies

## 67.7.2

### Patch Changes

- Updated dependencies

## 67.7.1

### Patch Changes

- [`3e30fae044b25`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e30fae044b25) -
  Cleanup feature flag for bug fix for emoji selection in React 18
- Updated dependencies

## 67.7.0

### Minor Changes

- [#125278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125278)
  [`f80ae8ed91fc9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f80ae8ed91fc9) -
  Adding data-vc attributes for tracking TTVC (go/ttvc).

## 67.6.33

### Patch Changes

- [#121899](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121899)
  [`3677f60eb34a2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3677f60eb34a2) -
  [ux] Fix editor emoji selection in React 18.

## 67.6.32

### Patch Changes

- Updated dependencies

## 67.6.31

### Patch Changes

- Updated dependencies

## 67.6.30

### Patch Changes

- Updated dependencies

## 67.6.29

### Patch Changes

- Updated dependencies

## 67.6.28

### Patch Changes

- Updated dependencies

## 67.6.27

### Patch Changes

- [#112111](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112111)
  [`431990381260c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/431990381260c) -
  Remove isFedRamp check from emoji FE
- Updated dependencies

## 67.6.26

### Patch Changes

- [#112164](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112164)
  [`9483ff476c29c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9483ff476c29c) -
  [ux] Migrated native HTML buttons to Pressable from `@atlaskit/primitives`.

## 67.6.25

### Patch Changes

- Updated dependencies

## 67.6.24

### Patch Changes

- Updated dependencies

## 67.6.23

### Patch Changes

- [#103348](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103348)
  [`bb53e8427f02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bb53e8427f02) -
  Migrated to new Atlaskit Buttons and Primitives.
- Updated dependencies

## 67.6.22

### Patch Changes

- Updated dependencies

## 67.6.21

### Patch Changes

- [#92860](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92860)
  [`7af6143adb5c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7af6143adb5c) -
  Update owning team

## 67.6.20

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component

## 67.6.19

### Patch Changes

- [#91862](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91862)
  [`02c06e61c6f9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02c06e61c6f9) -
  [ux] Update spacing styles to use tokens

## 67.6.18

### Patch Changes

- [#86796](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86796)
  [`0f85b3ff0e7a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0f85b3ff0e7a) -
  Fix matching of FedRAMP URLs for SHA256 usage when uploading emoji

## 67.6.17

### Patch Changes

- [#84829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84829)
  [`a6299ec57bc3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a6299ec57bc3) -
  Internal change to replace hardcoded font fallback values with an exported constant. There is no
  expected visual difference.

## 67.6.16

### Patch Changes

- [#83297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83297)
  [`6b1707c169e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b1707c169e0) -
  The internal composition of this component has changed. There is no expected change in behaviour.

## 67.6.15

### Patch Changes

- [#83176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83176)
  [`5c64e4657ef3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c64e4657ef3) -
  [ux] Minor changes to replace deprecated font tokens with new tokens. There may be some very
  slight differences in font size if the previous value was incorrectly applied, and slight
  differences in line height to match the new typography system.

## 67.6.14

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 67.6.13

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 67.6.12

### Patch Changes

- [#80639](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80639)
  [`1e52617908c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1e52617908c0) -
  React 18 types for @atlaskit/emoji

## 67.6.11

### Patch Changes

- [#75387](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75387)
  [`a1d427c64ec5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a1d427c64ec5) -
  [ux] ED-22014 Emojis now use SHA256 for media uploads
- Updated dependencies

## 67.6.10

### Patch Changes

- [#73588](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73588)
  [`d06aa1426a45`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d06aa1426a45) -
  Thess packages has been added to the Jira push model.

## 67.6.9

### Patch Changes

- [#64647](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64647)
  [`f2cd17119b76`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2cd17119b76) -
  [ECA11Y-15] Fixing screen reader announcement for Emoji

## 67.6.8

### Patch Changes

- Updated dependencies

## 67.6.7

### Patch Changes

- [#60436](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60436)
  [`baaebe9763d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/baaebe9763d8) -
  [ED-21053] Bumped jest version to pull in latest jsom patches
- Updated dependencies

## 67.6.6

### Patch Changes

- Updated dependencies

## 67.6.5

### Patch Changes

- Updated dependencies

## 67.6.4

### Patch Changes

- Updated dependencies

## 67.6.3

### Patch Changes

- Updated dependencies

## 67.6.2

### Patch Changes

- Updated dependencies

## 67.6.1

### Patch Changes

- Updated dependencies

## 67.6.0

### Minor Changes

- [#43046](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43046)
  [`b48c8bbb269`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b48c8bbb269) - Add
  media tokens to query attributes when altRepresentation is used

## 67.5.12

### Patch Changes

- [#42406](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42406)
  [`b847b791658`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b847b791658) - Use
  import type

## 67.5.11

### Patch Changes

- [#41659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41659)
  [`a0c97a19dba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0c97a19dba) - Remove
  unused utils and depreciated exports in mediaClient.
- Updated dependencies

## 67.5.10

### Patch Changes

- [#41409](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41409)
  [`54e3f8659fc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54e3f8659fc) - update
  usage of angle-bracket type assertion to instead use 'as' type assertion

## 67.5.9

### Patch Changes

- [#40647](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40647)
  [`0de92f17021`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0de92f17021) - Bump
  react-focus-lock to latest version

## 67.5.8

### Patch Changes

- [#41080](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41080)
  [`bec2dcb2370`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bec2dcb2370) - Update
  type definition for variables

## 67.5.7

### Patch Changes

- [#40674](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40674)
  [`11211011de2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11211011de2) -
  Necessary release to unblock master in Atlassian Frontend Monorepo.

## 67.5.6

### Patch Changes

- [#40447](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40447)
  [`dfa79d120f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dfa79d120f0) - [ux]
  [ECA11Y-69] Minor refactoring of accessibility Upload Emoji preview message

## 67.5.5

### Patch Changes

- [#40339](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40339)
  [`a5aac31e4d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5aac31e4d0) - prevent
  ENTER to trigger form submit if emoji picker is under a form

## 67.5.4

### Patch Changes

- [#40318](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40318)
  [`eb2a6ac5031`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb2a6ac5031) - fix
  regression issue in emoji picker search after react-virtual deps bump

## 67.5.3

### Patch Changes

- [#39006](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39006)
  [`aa456f60b3d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aa456f60b3d) - [ux]
  [ECA11Y-31] Refactored Upload own emoji component accessibility

## 67.5.2

### Patch Changes

- [#40156](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40156)
  [`07e2883caee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07e2883caee) - upgrade
  @tanstack/react-virtual

## 67.5.1

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 67.5.0

### Minor Changes

- [#39662](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39662)
  [`630ece558fe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/630ece558fe) - Added
  onlyFetchOnDemand config to disable fetching by default in EmojiCommonProvider

### Patch Changes

- Updated dependencies

## 67.4.10

### Patch Changes

- Updated dependencies

## 67.4.9

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 67.4.8

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 67.4.7

### Patch Changes

- [#37464](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37464)
  [`540428b9e6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/540428b9e6d) -
  [ED-17394] Add button type to skin tone selector to prevent it triggering create ticket form

## 67.4.6

### Patch Changes

- [#35117](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35117)
  [`54ce14a4fd3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54ce14a4fd3) -
  [ED-18129] Duplicate Enzyme mount helper to avoid circular references in Emoji and Status

## 67.4.5

### Patch Changes

- Updated dependencies

## 67.4.4

### Patch Changes

- [#33870](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33870)
  [`82f7f9600a9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82f7f9600a9) - Migrated
  to declarative entry points internally for emoji and reactions. Public API is unchanged.

## 67.4.3

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 67.4.2

### Patch Changes

- [#33771](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33771)
  [`cccd619ffc5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cccd619ffc5) - fix
  focus style for category selector

## 67.4.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 67.4.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 67.3.2

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils
- Updated dependencies

## 67.3.1

### Patch Changes

- [#31888](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31888)
  [`0a30e729c1d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0a30e729c1d) - fix
  styling issue of headings in uploader screen and delete emoji screen of emoji picker

## 67.3.0

### Minor Changes

- [#31891](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31891)
  [`f31280da145`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f31280da145) - fix
  category reset when tone changed, update error message translations, improve error message for
  screen reader, improve auto focus on choose file screen

### Patch Changes

- [`e8ff53a79be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e8ff53a79be) - minor
  accessibility improvements in emoji picker
- [`53c4778831c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/53c4778831c) - [ux] add
  keyboard support for delete emoji
- [`3256c34030f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3256c34030f) - Fix
  picker so that it always highlights the first category when first opened
- [`788a4d63c82`](https://bitbucket.org/atlassian/atlassian-frontend/commits/788a4d63c82) - fix
  focus issue with tone selector
- [`10ae56adac7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/10ae56adac7) - fix:
  emoji is shown as grey box after successfully uploading

## 67.2.1

### Patch Changes

- [#31848](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31848)
  [`a73ef9ebecb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a73ef9ebecb) - Add ssr
  rendering metadata to resourced emoji loaded experience

## 67.2.0

### Minor Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`2b2aa109521`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b2aa109521) - [ux]
  improve keyboard navigation in emoji picker list, improve category highlight logic in emoji picker
- [`7e3c38a86ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e3c38a86ef) - [ux]
  [COLLAB-2264] add arrow keys support for navigating categories selctor in emoji picker, used tabs
  structure for emoji picker with category selctor for better accessibility, added more aria-labels
  for category selector and picker list panel for accessibility, highlight first category in emoji
  picker at start

### Patch Changes

- [`d06e5f9c381`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d06e5f9c381) - Fixed
  accessibility issues in upload emoji journey flagged by axe and added accessibility tests
- [`2c650251e9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2c650251e9a) - Improve
  uploading custom emoji experience for screen reader user
- [`ef218ded5ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ef218ded5ca) -
  ResourcedEmoji component will fallback when provider fails to fetch
- [`37192cbc921`](https://bitbucket.org/atlassian/atlassian-frontend/commits/37192cbc921) - Scroll
  and focus on newly uploaded emoji in the picker list after uploading
- [`36f471471e3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/36f471471e3) - fix
  scroll to category when click category in category toolbar
- [`ed20cc3d0d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ed20cc3d0d9) - Changed
  'Choose File' button in Emoji Picker to a standard button
- [`47c411e6564`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47c411e6564) - [ux]
  [COLLAB-2281] Improve keyboard experience with tone selector, changes include allow arrow key
  nagivation, allow Tab key to close tone selector, focus on the selected/default tone when tone
  selector is expanded, focus on tone selector trigger button after closing tone selector
- [`2896c02e6cb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2896c02e6cb) - update
  aria attributes across emoji components to improve accessibility
- [`d4234822fb6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4234822fb6) - [ux]
  Updated focus styling to align with Atlassian Design System styling
- [`221f0101322`](https://bitbucket.org/atlassian/atlassian-frontend/commits/221f0101322) - Fixes a
  bug where get token could be called multiple times while in flight
- [`1537683bd72`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1537683bd72) - clean up
  css of emoji picker
- [`73b9fda49ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73b9fda49ad) - Fixed
  accessibility issues in emoji picker flagged by axe
- Updated dependencies

## 67.1.0

### Minor Changes

- [#30248](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30248)
  [`27b1925f52a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27b1925f52a) - - search
  emoji in emoji picker will scroll to top
  - improve emoji search analytics tracking
  - add debounce to emoji search
  - fix duplicated calls triggered by each emoji search
  - functional component refactoring for VirtualList and EmojiPickerListSearch

### Patch Changes

- Updated dependencies

## 67.0.7

### Patch Changes

- [#29470](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29470)
  [`afd73c661b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/afd73c661b7) - Fixed
  regression bug where selecting a category highlighted wrong category in category tracker
- [`3fdb998a000`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fdb998a000) - Unblock
  hot-102193 to bump emoji to latest.
- [`858c6abd872`](https://bitbucket.org/atlassian/atlassian-frontend/commits/858c6abd872) - Fix bug
  that was causing the emoji picker to crash on initial rendering
- [`e2c42bb9cdd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e2c42bb9cdd) - [ux] fix
  emoji picker horizontal scrollbar issue
- [`6d710a9b5b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d710a9b5b0) - clean up
  delete preview styling
- Updated dependencies

## 67.0.6

### Patch Changes

- [#29667](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29667)
  [`d16c7d57428`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d16c7d57428) - Update
  teams.json to reflect current team

## 67.0.5

### Patch Changes

- Updated dependencies

## 67.0.4

### Patch Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`d260a1e3af3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d260a1e3af3) - This is
  a dummy changeset to force a patch bump. No files were changed.
- [`93f02aebfa0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93f02aebfa0) -
  Intangible change to fix product integration version alignment within confluence.

## 67.0.3

### Patch Changes

- [#29080](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29080)
  [`7d2488dcbcf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d2488dcbcf) - Upgrade
  lru-fast@0.2.2 to lru_map

## 67.0.2

### Patch Changes

- Updated dependencies

## 67.0.1

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 67.0.0

### Major Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`f25b0c5379b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f25b0c5379b) - Drop
  support for legacy React Context, and create new EmojiCommonProvider to provide emoji provider
- [`62789954243`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62789954243) -
  react-virutlaized has been replaced with @tanstack/react-virutal in @atlaskit/emoji

### Minor Changes

- [`c7649c62641`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c7649c62641) - add
  getEmojiProvider in EmojiResource to return emoji provider
- [`1d41bbc2965`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d41bbc2965) - This
  changeset introduces non breaking changes to support ssr within the loader emoji component
- [`b7678f756b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b7678f756b3) - useEmoji
  hook introduced to work along side EmojiCommonProvider

### Patch Changes

- [`d9b8aef8963`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9b8aef8963) - Remove
  resolution of optimistic image url inside resourced emoji
- [`2d8e77c92f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2d8e77c92f0) - Remove
  export from useEmoji hook
- [`157052c5719`](https://bitbucket.org/atlassian/atlassian-frontend/commits/157052c5719) - improve
  sampling algorithm in ufo analytics, and add lazyload metadata to emoji rendered ufo analytics
- [`004378db934`](https://bitbucket.org/atlassian/atlassian-frontend/commits/004378db934) - Fix
  VirtualList component force rendering while been unmounted and re-mounted in the DOM
- Updated dependencies

## 66.1.2

### Patch Changes

- Updated dependencies

## 66.1.1

### Patch Changes

- Updated dependencies

## 66.1.0

### Minor Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`cde71051978`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cde71051978) - [ux]
  Provide size options for emoji picker, including `small`, `medium`, and `large`. Make `medium`
  size for emoji picker by default, which will enlarge emoji picker to show more emojis.

### Patch Changes

- [`1324afa6676`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1324afa6676) - Add
  autofocus for emoji picker inside requestAnimationFrame
- Updated dependencies

## 66.0.3

### Patch Changes

- Updated dependencies

## 66.0.2

### Patch Changes

- [#25860](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25860)
  [`cdf42c26e75`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cdf42c26e75) - Upgrade
  emotion library to use latest version 11
- [`cb5bbf2cd8c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb5bbf2cd8c) - Add
  testId to cancel upload button. No behaviour change.
- [`d74d5065a25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d74d5065a25) - minor
  analytics update
- Updated dependencies

## 66.0.1

### Patch Changes

- [#24710](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24710)
  [`98b7ff82dae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/98b7ff82dae) - [UX] To
  remove the unwanted styles (which is taken care in typeahead list component ED-15655)
- [`f86e84d3cd8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f86e84d3cd8) - ED-13980
  Changes to make typeahead menu accessible by adding assistive text and improving keyboard
  navigation
- Updated dependencies

## 66.0.0

### Major Changes

- [#25696](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25696)
  [`052c7e4e4b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/052c7e4e4b2) - Update
  emoji interface types to include fetchByEmojiId

## 65.2.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 65.2.0

### Minor Changes

- [#24004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24004)
  [`dc70b6076fb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc70b6076fb) -
  Converted emoji picker component children to functional components.
- [`f397ebff733`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f397ebff733) - Emoji
  Upload Component refactor to functional
- [`f39be18203b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f39be18203b) -
  ToneSelector and EmojiActions functional component conversion
- [`2a233390245`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a233390245) - Emoji
  Upload Picker and File Chooser functional component refactor
- [`02b3743e97a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02b3743e97a) -
  Converted emoji picker component to functional and fixed emoji preview bugs
- [`16b6d3503f3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/16b6d3503f3) -
  EmojiErrorMessage, RetryableButton and Popup refactor to functional components
- [`8a79098bcca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8a79098bcca) -
  CachiningEmoji and EmojiPreviewComponent functional component conversion
- [`7f5cfd05d71`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f5cfd05d71) - Revert
  changes that causing the emoji picker emoji preview to jump

### Patch Changes

- [`fa52e2a1ffd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa52e2a1ffd) - Convert
  the 04, 13, 19 and 03 emoji examples to function components
- [`277d88799b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/277d88799b0) - Convert
  emoji example from class to functional
- Updated dependencies

## 65.1.1

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 65.1.0

### Minor Changes

- [#23381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23381)
  [`cceb3262363`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cceb3262363) - [ux]
  Show preview below the scrollable emoji box

### Patch Changes

- [`641bf010d2a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/641bf010d2a) - Added
  JSDoc comments for exposing props
- [`c47218c565a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c47218c565a) - Convert
  the demo resource control to functional componment

## 65.0.0

### Major Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`06232e0f8dd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/06232e0f8dd) - [ux] Opt
  In SSR for Resourced Emoji and Emoji Placeholder with EmojiResource interfaces

### Minor Changes

- [`34155ee7563`](https://bitbucket.org/atlassian/atlassian-frontend/commits/34155ee7563) - add
  sampling for 2 ufo experiences to reduce volume of analytics
- [`11f56527739`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11f56527739) - Export
  emoji placeholder class name

### Patch Changes

- [`cd92dca3d5c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd92dca3d5c) - minor
  improvements on upload emoji and add more tests
- Updated dependencies

## 64.7.1

### Patch Changes

- [#22029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22029)
  [`6e01776f0b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e01776f0b7) - remove
  placeholder when lazy load emoji
- [`6e01776f0b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e01776f0b7) - fix
  placeholder issue in lazy loaded emoji by removing it and re-write the anlytics tracking around it
- [`c3f9e9bce1c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3f9e9bce1c) - Add
  custom information to failure and abort events for UFO experiences
- Updated dependencies

## 64.7.0

### Minor Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`2b241314079`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b241314079) - improve
  lazy load emoji with placeholder and improved analtyics tracking

## 64.6.1

### Patch Changes

- Updated dependencies

## 64.6.0

### Minor Changes

- [#20721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20721)
  [`b926172a999`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b926172a999) - Custom
  Emoji Assets now load using inline media tokens preventing 401s

### Patch Changes

- Updated dependencies

## 64.5.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`a424e62b264`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a424e62b264) - Changes
  to support Node 16 Typescript definitions from `@types/node`.

## 64.5.1

### Patch Changes

- [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 64.5.0

### Minor Changes

- [#20033](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20033)
  [`fcb3b3f77e2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fcb3b3f77e2) - Context
  Provider to convert legacy providers to non legacy providers

### Patch Changes

- Updated dependencies

## 64.4.1

### Patch Changes

- [#20530](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20530)
  [`15f783a5684`](https://bitbucket.org/atlassian/atlassian-frontend/commits/15f783a5684) - export
  ufo experience name and ufo component name, update component name for emoji recorded experience

## 64.4.0

### Minor Changes

- [#20147](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20147)
  [`39031597fa1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/39031597fa1) - added
  more UFO experiences support

## 64.3.0

### Minor Changes

- [#19618](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19618)
  [`753e9b6b610`](https://bitbucket.org/atlassian/atlassian-frontend/commits/753e9b6b610) - Migrated
  styles from typestyle to emotion
- [`f862d5ae7aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f862d5ae7aa) - remove
  RxJs peer dependency

### Patch Changes

- [`e68c59796b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e68c59796b5) - Fix
  EmojiId encoding
- [`963a1369eac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/963a1369eac) - This is
  a revert commit to a refactor that has not been released for legacy context provider
- [`876cae9c606`](https://bitbucket.org/atlassian/atlassian-frontend/commits/876cae9c606) - Changed
  selector first-child to first-of-type to better support SSR
- [`62edf20ab1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62edf20ab1e) - Migrates
  all usage of brand tokens to either selected or information tokens. This change is purely for
  semantic reasons, there are no visual or behavioural changes.
- Updated dependencies

## 64.2.1

### Patch Changes

- [#19619](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19619)
  [`85397ad6786`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85397ad6786) - add
  emoji-rendered and emoji-resource-fetched UFO experiences

## 64.2.0

### Minor Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`ae891ccd4c2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae891ccd4c2) - Refactor
  legacy context providers and update tests to use react testing library

### Patch Changes

- [`63f11b8ade4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63f11b8ade4) - support
  proxy via webpack config cli
- Updated dependencies

## 64.1.1

### Patch Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`21e15939c73`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21e15939c73) - add SSR
  examples for emoji
- [`95015909035`](https://bitbucket.org/atlassian/atlassian-frontend/commits/95015909035) - Fixed
  issue where some of the examples where crashing.

## 64.1.0

### Minor Changes

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - [ux]
  Task: https://a11y-internal.atlassian.net/browse/AK-97, Emoji picker: made emojis list keyboard
  accessible, moved tone selector and place it right after search input, placed upload/remove emoji
  menus above the emoji list.
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Remove
  @atlaskit/tooltip from critical path of rendering emoji
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Upgrade
  js-search to v2

### Patch Changes

- Updated dependencies

## 64.0.1

### Patch Changes

- Updated dependencies

## 64.0.0

### Major Changes

- [#14810](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14810)
  [`47f58da5946`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47f58da5946) -
  ED-13322, ED-13324, ED-13326, ED-13323, ED-13204: Upgrade and support react-intl@^5.18.1 including
  breaking API changes, types and tests in atlassian-frontend packages

  What changed: Upgraded our react-intl support from ^2.6.0 to ^5.18.1. This means editor packages
  now rely on consumers installing ^5.18.1, otherwise editor usage of react-intl will mismatch with
  actual installed react-intl APIs. Why change was made: As part of a coordinated upgrade effort
  across AF packages, as react-intl v2 is quite dated. How consumer should update their code: Ensure
  react-intl ^5.18.1 is installed in consuming applications.

  Upgrade guide: To consume atlassian-frontend packages that use react-intl5 setup a second provider
  for the new version, using an npm alias

  ```js
  "react-intl": "^2.6.0",
  "react-intl-next": "npm:react-intl@^5.18.1",
  ```

  ```js
  import { IntlProvider } from 'react-intl';
  import { IntlProvider as IntlNextProvider } from 'react-intl-next';

  return (
  	<IntlProvider
  		key={locale}
  		data-test-language={locale}
  		locale={locale}
  		defaultLocale={DEFAULT_LOCALE}
  		messages={messages}
  	>
  		<IntlNextProvider
  			key={locale}
  			data-test-language={locale}
  			locale={locale}
  			defaultLocale={DEFAULT_LOCALE}
  			messages={messages}
  		>
  			{children}
  		</IntlNextProvider>
  	</IntlProvider>
  );
  ```

## 63.2.0

### Minor Changes

- [#16716](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16716)
  [`4f221a2664a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f221a2664a) -
  Instrumented `@atlaskit/emoji` with the new theming package, `@atlaskit/tokens`. New tokens will
  be visible only in applications configured to use the new Tokens API (currently in alpha).These
  changes are intended to be interoperable with the legacy theme implementation. Legacy dark mode
  users should expect no visual or breaking changes.

## 63.1.10

### Patch Changes

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`5ee9d374461`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ee9d374461) - [ux]
  AK-218: Emoji CategorySelector add outline to the category buttons on focus, add aria-label
- [`022437d88d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/022437d88d0) - [ux]
  AK-812 Emoji toolbar button hover state meet minimum contrast requirements
- [`1f5f0470fdd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f5f0470fdd) - New
  emoji link label with input

## 63.1.9

### Patch Changes

- Updated dependencies

## 63.1.8

### Patch Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`12ab65f8153`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12ab65f8153) -
  Disabling flaky test
- Updated dependencies

## 63.1.7

### Patch Changes

- [#13209](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13209)
  [`252a76e7f61`](https://bitbucket.org/atlassian/atlassian-frontend/commits/252a76e7f61) - Updated
  comment reference to moved xregexp-transformer package

## 63.1.6

### Patch Changes

- [#12837](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12837)
  [`81c07c8a095`](https://bitbucket.org/atlassian/atlassian-frontend/commits/81c07c8a095) - AK-340:
  add screen reader description text to the Choose custom emoji button
- [`6f94f8032cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6f94f8032cd) - AK-95:
  fetch emoji as images in order to fix Windows High Contrast mode issues
- [`e7d86570528`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7d86570528) - AK-110,
  Emoji picker: make skin tone selection accessible for screen-reader and keyboard users
- Updated dependencies

## 63.1.5

### Patch Changes

- [#12328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12328)
  [`351177c316c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/351177c316c) - Emoji
  component: add aria-label attr to the Search Emoji input field
- [`10932f6ae07`](https://bitbucket.org/atlassian/atlassian-frontend/commits/10932f6ae07) -
  SPFE-561: Remove the URLSearchParams polyfill
- Updated dependencies

## 63.1.4

### Patch Changes

- [#10569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10569)
  [`2c076bc792a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2c076bc792a) - Update
  internal component usage

## 63.1.3

### Patch Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`6c5df7efe3d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c5df7efe3d) - ED-11854
  Improve localStorage detection
- Updated dependencies

## 63.1.2

### Patch Changes

- Updated dependencies

## 63.1.1

### Patch Changes

- [#8178](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8178)
  [`18820a0a9a1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/18820a0a9a1) - Internal
  changes to break up internal component structure of EmojiPicker
- Updated dependencies

## 63.1.0

### Minor Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`7ddbf962bd9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ddbf962bd9) - [ux]
  Updated and added new translations

## 63.0.13

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 63.0.12

### Patch Changes

- Updated dependencies

## 63.0.11

### Patch Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`401be935e9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/401be935e9) - Fix bug
  with emoji category selector not working inside forms
- Updated dependencies

## 63.0.10

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 63.0.9

### Patch Changes

- Updated dependencies

## 63.0.8

### Patch Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`c0533f4b35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0533f4b35) - Upgrade
  analytics-next to prevent event loss
  (https://hello.atlassian.net/wiki/spaces/AFP/blog/2020/08/26/828144759/ACTION+REQUIRED+-+upgrade+analytics-next+to+prevent+event+loss)
- Updated dependencies

## 63.0.7

### Patch Changes

- [#4932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4932)
  [`bee2157c1b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bee2157c1b) - Remove
  usage of @atlaskit/util-common-test package

## 63.0.6

### Patch Changes

- Updated dependencies

## 63.0.5

### Patch Changes

- Updated dependencies

## 63.0.4

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 63.0.3

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 63.0.2

### Patch Changes

- Updated dependencies

## 63.0.1

### Patch Changes

- [#3369](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3369)
  [`d03bff2147`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d03bff2147) - updated
  translations

## 63.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 62.8.4

### Patch Changes

- Updated dependencies

## 62.8.3

### Patch Changes

- Updated dependencies

## 62.8.2

### Patch Changes

- [#2576](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2576)
  [`fc83c36503`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc83c36503) - Update
  translation files via Traduki build

## 62.8.1

### Patch Changes

- [#2137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2137)
  [`54d82b49f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54d82b49f0) - Remove
  unused dependencies
- [`98f462e2aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/98f462e2aa) - Bumping
  use the latest version of @atlaskit/spinner
- Updated dependencies

## 62.8.0

### Minor Changes

- [#1868](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/1868)
  [`7d80e07781`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d80e07781) - ED-9040
  Add class to image emojis so they can be distinguished from sprite emojis in the DOM

### Patch Changes

- Updated dependencies

## 62.7.2

### Patch Changes

- [patch][f5dcc0bc6a](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5dcc0bc6a):

  added retries on 404 errors when fetching emoji from media- Updated dependencies
  [168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):

- Updated dependencies
  [7e26fba915](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e26fba915):
- Updated dependencies
  [0c270847cb](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c270847cb):
- Updated dependencies
  [5f8e3caf72](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f8e3caf72):
- Updated dependencies
  [11ff95c0f0](https://bitbucket.org/atlassian/atlassian-frontend/commits/11ff95c0f0):
- Updated dependencies
  [692692ba24](https://bitbucket.org/atlassian/atlassian-frontend/commits/692692ba24):
- Updated dependencies
  [109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):
- Updated dependencies
  [205b05851a](https://bitbucket.org/atlassian/atlassian-frontend/commits/205b05851a):
- Updated dependencies
  [b9903e773a](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9903e773a):
- Updated dependencies
  [823d80f31c](https://bitbucket.org/atlassian/atlassian-frontend/commits/823d80f31c):
- Updated dependencies
  [fd782b0705](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd782b0705):
- Updated dependencies
  [d80b8e8fdb](https://bitbucket.org/atlassian/atlassian-frontend/commits/d80b8e8fdb):
- Updated dependencies
  [3644fc1afe](https://bitbucket.org/atlassian/atlassian-frontend/commits/3644fc1afe):
- Updated dependencies
  [62f1f218d9](https://bitbucket.org/atlassian/atlassian-frontend/commits/62f1f218d9):
- Updated dependencies
  [6eb8c0799f](https://bitbucket.org/atlassian/atlassian-frontend/commits/6eb8c0799f):
  - @atlaskit/docs@8.5.1
  - @atlaskit/editor-test-helpers@11.1.0
  - @atlaskit/theme@9.5.3
  - @atlaskit/media-client@6.1.0
  - @atlaskit/analytics-next@6.3.6
  - @atlaskit/button@13.3.10

## 62.7.1

### Patch Changes

- [patch][8126e7648c](https://bitbucket.org/atlassian/atlassian-frontend/commits/8126e7648c):

  Measure failures and successes in inserting emoji- Updated dependencies
  [eb962d2c36](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb962d2c36):

- Updated dependencies
  [4d3749c9e6](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d3749c9e6):
- Updated dependencies
  [70b68943d1](https://bitbucket.org/atlassian/atlassian-frontend/commits/70b68943d1):
- Updated dependencies
  [4bec09aa74](https://bitbucket.org/atlassian/atlassian-frontend/commits/4bec09aa74):
- Updated dependencies
  [d63888b5e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/d63888b5e5):
- Updated dependencies
  [6dcad31e41](https://bitbucket.org/atlassian/atlassian-frontend/commits/6dcad31e41):
- Updated dependencies
  [8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):
- Updated dependencies
  [bdf25b1c4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/bdf25b1c4c):
- Updated dependencies
  [645918eda6](https://bitbucket.org/atlassian/atlassian-frontend/commits/645918eda6):
- Updated dependencies
  [fad8a16962](https://bitbucket.org/atlassian/atlassian-frontend/commits/fad8a16962):
  - @atlaskit/media-client@6.0.0
  - @atlaskit/layer@8.0.2
  - @atlaskit/editor-test-helpers@11.0.0
  - @atlaskit/media-core@31.1.0
  - @atlaskit/docs@8.5.0

## 62.7.0

### Minor Changes

- [minor][a065689858](https://bitbucket.org/atlassian/atlassian-frontend/commits/a065689858):

  ED-8689: fixed creation of onClick for every render() of CategorySelector

### Patch Changes

- Updated dependencies
  [9d6b02c04f](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d6b02c04f):
- Updated dependencies
  [8183f7c8da](https://bitbucket.org/atlassian/atlassian-frontend/commits/8183f7c8da):
- Updated dependencies
  [0603860c07](https://bitbucket.org/atlassian/atlassian-frontend/commits/0603860c07):
  - @atlaskit/editor-test-helpers@10.6.0
  - @atlaskit/icon@20.0.2

## 62.6.3

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/visual-regression@0.1.9
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/button@13.3.7
  - @atlaskit/field-base@14.0.1
  - @atlaskit/icon@20.0.1
  - @atlaskit/layer@8.0.1
  - @atlaskit/section-message@4.1.5
  - @atlaskit/spinner@12.1.4
  - @atlaskit/theme@9.5.1
  - @atlaskit/tooltip@15.2.3
  - @atlaskit/editor-test-helpers@10.5.1
  - @atlaskit/elements-test-helpers@0.6.7
  - @atlaskit/util-data-test@13.1.1
  - @atlaskit/util-service-support@5.0.1
  - @atlaskit/media-client@5.0.1
  - @atlaskit/media-core@31.0.4

## 62.6.2

### Patch Changes

- Updated dependencies
  [3b19e30129](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b19e30129):
- Updated dependencies
  [fe4eaf06fc](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe4eaf06fc):
- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
  - @atlaskit/editor-test-helpers@10.5.0
  - @atlaskit/field-base@14.0.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/layer@8.0.0
  - @atlaskit/section-message@4.1.4
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/tooltip@15.2.2

## 62.6.1

### Patch Changes

- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
- Updated dependencies
  [cfcd27b2e4](https://bitbucket.org/atlassian/atlassian-frontend/commits/cfcd27b2e4):
- Updated dependencies
  [6ee177aeb4](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee177aeb4):
- Updated dependencies
  [ec929ab10e](https://bitbucket.org/atlassian/atlassian-frontend/commits/ec929ab10e):
  - @atlaskit/docs@8.3.0
  - @atlaskit/editor-test-helpers@10.4.3
  - @atlaskit/media-client@5.0.0
  - @atlaskit/media-core@31.0.3

## 62.6.0

### Minor Changes

- [minor][2d1aee3e47](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2d1aee3e47):

  EmojiProvider and UploadingEmojiProvider can be consumed directly from `@atlaskit/emoji/types`
  entrypoint

### Patch Changes

- Updated dependencies
  [c1d4898af5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1d4898af5):
- Updated dependencies
  [579779f5aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/579779f5aa):
- Updated dependencies
  [3c0f6feee5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c0f6feee5):
- Updated dependencies
  [10425b84b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/10425b84b4):
- Updated dependencies
  [f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):
- Updated dependencies
  [926798632e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926798632e):
  - @atlaskit/icon@19.0.11
  - @atlaskit/media-client@4.1.1
  - @atlaskit/theme@9.3.0
  - @atlaskit/editor-test-helpers@10.3.0

## 62.5.6

### Patch Changes

- [patch][88e1e909ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/88e1e909ac):

  ED-7487: Ensure EmojiPickerList scrolls in Safari

- Updated dependencies
  [24b8ea2667](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24b8ea2667):
  - @atlaskit/editor-test-helpers@10.1.3
  - @atlaskit/media-client@4.0.0
  - @atlaskit/media-core@31.0.0

## 62.5.5

- Updated dependencies
  [42a92cad4e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42a92cad4e):
  - @atlaskit/util-data-test@13.0.1
  - @atlaskit/util-service-support@5.0.0

## 62.5.4

### Patch Changes

- [patch][ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):

**FABDODGEM-13 Editor Damask Release** - [Internal post](http://go.atlassian.com/damask-release)

**BREAKING CHANGES**

- **Media:** Removed deprecated "context" property from media components in favor of
  "mediaClientConfig". This affects all public media UI components.
  - https://product-fabric.atlassian.net/browse/MS-2038
- **Tasks & Decisions:** Removed containerAri for task-decisions components.
  - https://product-fabric.atlassian.net/browse/ED-7631
- **Renderer:** Adapts to task-decision changes.
- **Editor Mobile Bridge:** Adapts to task-decision changes.
- **Util Data Test:** Adapts to task-decision changes.

---

**Affected Editor Components:**

tables, media, mobile, emoji, tasks & decisions, analytics

**Editor**

- Support nested actions in stage-0 schema; Change DOM representation of actions
  - https://product-fabric.atlassian.net/browse/ED-7674
- Updated i18n translations
  - https://product-fabric.atlassian.net/browse/ED-7750
- Improved analytics & crash reporting (via a new error boundary)
  - https://product-fabric.atlassian.net/browse/ED-7766
  - https://product-fabric.atlassian.net/browse/ED-7806
- Improvements to heading anchor links.
  - https://product-fabric.atlassian.net/browse/ED-7849
  - https://product-fabric.atlassian.net/browse/ED-7860
- Copy/Paste improvements
  - https://product-fabric.atlassian.net/browse/ED-7840
  - https://product-fabric.atlassian.net/browse/ED-7849
- Fixes for the selection state of Smart links.
  - https://product-fabric.atlassian.net/browse/ED-7602?src=confmacro
- Improvements for table resizing & column creation.
  - https://product-fabric.atlassian.net/browse/ED-7698
  - https://product-fabric.atlassian.net/browse/ED-7319
  - https://product-fabric.atlassian.net/browse/ED-7799

**Mobile**

- GASv3 Analytics Events are now relayed from the web to the native context, ready for dispatching.
  - https://product-fabric.atlassian.net/browse/FM-2502
- Hybrid Renderer Recycler view now handles invalid ADF nodes gracefully.
  - https://product-fabric.atlassian.net/browse/FM-2370

**Media**

- Improved analytics
  - https://product-fabric.atlassian.net/browse/MS-2036
  - https://product-fabric.atlassian.net/browse/MS-2145
  - https://product-fabric.atlassian.net/browse/MS-2416
  - https://product-fabric.atlassian.net/browse/MS-2487
- Added shouldOpenMediaViewer property to renderer
  - https://product-fabric.atlassian.net/browse/MS-2393
- Implemented analytics for file copy
  - https://product-fabric.atlassian.net/browse/MS-2036
- New `media-viewed` event dispatched when media is interacted with via the media card or viewer.
  - https://product-fabric.atlassian.net/browse/MS-2284
- Support for `alt` text attribute on media image elements.
  - https://product-fabric.atlassian.net/browse/ED-7776

**i18n-tools**

Bumped dependencies.

- Updated dependencies
  [bd94b1d552](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd94b1d552):
- Updated dependencies
  [e7b5c917de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7b5c917de):
  - @atlaskit/util-data-test@13.0.0
  - @atlaskit/media-core@30.0.17
  - @atlaskit/media-client@3.0.0

## 62.5.3

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 62.5.2

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 62.5.1

- Updated dependencies
  [80adfefba2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80adfefba2):
  - @atlaskit/editor-test-helpers@10.0.0

## 62.5.0

### Minor Changes

- [minor][8b73f10071](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b73f10071):

  fixed emoji CDN urls to ddev and re-enabled VR tests

## 62.4.1

### Patch Changes

- [patch][c2ffd0a09a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2ffd0a09a):

  ED-7682: Fixes copy and pasting a media based emoji from renderer to editor, provide an ID on the
  image tag.

## 62.4.0

### Minor Changes

- [minor][c6efb2f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c6efb2f5b6):

  Prefix the legacy lifecycle methods with UNSAFE\_\* to avoid warning in React 16.9+

  More information about the deprecation of lifecycles methods can be found here:
  https://reactjs.org/blog/2018/03/29/react-v-16-3.html#component-lifecycle-changes

## 62.3.4

### Patch Changes

- [patch][3797db3796](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3797db3796):

  ED-7513: fixed pasting content with an emoji duplicates the emoji as an image in Editor

## 62.3.3

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 62.3.2

### Patch Changes

- [patch][0d7d459f1a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d7d459f1a):

  Fixes type errors which were incompatible with TS 3.6

## 62.3.1

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 62.3.0

### Minor Changes

- [minor][66c5c88f4a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/66c5c88f4a):

  Refactor emoji to use typeahead plugin

## 62.2.11

### Patch Changes

- [patch][926b43142b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926b43142b):

  Analytics-next has been converted to Typescript. Typescript consumers will now get static type
  safety. Flow types are no longer provided. No behavioural changes.

  **Breaking changes**
  - `withAnalyticsForSumTypeProps` alias has been removed, please use `withAnalyticsEvents`
  - `AnalyticsContextWrappedComp` alias has been removed, please use `withAnalyticsContext`

  **Breaking changes to TypeScript annotations**
  - `withAnalyticsEvents` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - `withAnalyticsContext` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - Type `WithAnalyticsEventProps` has been renamed to `WithAnalyticsEventsProps` to match source
    code
  - Type `CreateUIAnalyticsEventSignature` has been renamed to `CreateUIAnalyticsEvent` to match
    source code
  - Type `UIAnalyticsEventHandlerSignature` has been renamed to `UIAnalyticsEventHandler` to match
    source code
  - Type `AnalyticsEventsPayload` has been renamed to `AnalyticsEventPayload`
  - Type `ObjectType` has been removed, please use `Record<string, any>` or `[key: string]: any`
  - Type `UIAnalyticsEventInterface` has been removed, please use `UIAnalyticsEvent`
  - Type `AnalyticsEventInterface` has been removed, please use `AnalyticsEvent`
  - Type `CreateAndFireEventFunction` removed and should now be inferred by TypeScript
  - Type `AnalyticsEventUpdater` removed and should now be inferred by TypeScript

## 62.2.10

### Patch Changes

- [patch][f171f08d59](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f171f08d59):

  Switch from Media's Context to Media's MediaClient

## 62.2.9

### Patch Changes

- [patch][af6787c63d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/af6787c63d):

  Export EmojiTypeAheadList from @atlaskit/emoji/typeahead

## 62.2.8

### Patch Changes

- [patch][6785d8d4e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6785d8d4e4):

  Move @types/js-search from dependencies to devDependencies.

## 62.2.7

### Patch Changes

- [patch][43f66019ee](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/43f66019ee):

  Updates dependency on p-wait-for

## 62.2.6

### Patch Changes

- [patch][688f2957ca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/688f2957ca):

  Fixes various TypeScript errors which were previously failing silently

## 62.2.5

### Patch Changes

- [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

  Consume analytics-next ts type definitions as an ambient declaration.

## 62.2.4

### Patch Changes

- [patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

  Fixes bug, missing version.json file

## 62.2.3

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

  In this PR, we are:
  - Re-introducing dist build folders
  - Adding back cjs
  - Replacing es5 by cjs and es2015 by esm
  - Creating folders at the root for entry-points
  - Removing the generation of the entry-points at the root Please see this
    [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this
    [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points)
    for further details

## 62.2.2

### Patch Changes

- [patch][d0db01b410](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d0db01b410):

  TypeScript users of withAnalyticsEvents and withAnalyticsContext are now required to provide props
  as a generic type. This is so that TypeScript can correctly calculate the props and defaultProps
  of the returned component.

  Before:

  ```typescript
  withAnalyticsEvents()(Button) as ComponentClass<Props>;
  ```

  After:

  ```typescript
  withAnalyticsEvents<Props>()(Button);
  ```

## 62.2.1

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/button@13.0.9
  - @atlaskit/field-base@13.0.6
  - @atlaskit/section-message@4.0.5
  - @atlaskit/tooltip@15.0.2
  - @atlaskit/editor-test-helpers@9.5.2
  - @atlaskit/icon@19.0.0

## 62.2.0

### Minor Changes

- [minor][11cb8d8626](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/11cb8d8626):
  - Remove @atlaskit/analytics dependency.

## 62.1.7

- Updated dependencies
  [67f06f58dd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/67f06f58dd):
  - @atlaskit/icon@18.0.1
  - @atlaskit/tooltip@15.0.0

## 62.1.6

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/button@13.0.8
  - @atlaskit/field-base@13.0.4
  - @atlaskit/section-message@4.0.2
  - @atlaskit/tooltip@14.0.3
  - @atlaskit/editor-test-helpers@9.3.9
  - @atlaskit/icon@18.0.0

## 62.1.5

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 62.1.4

- Updated dependencies
  [215688984e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/215688984e):
  - @atlaskit/button@13.0.4
  - @atlaskit/field-base@13.0.1
  - @atlaskit/spinner@12.0.0

## 62.1.3

- [patch][ee970b5526](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ee970b5526):
  - Detect emoji gender and skintone correctly on selection

## 62.1.2

- [patch][9eb495b1e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9eb495b1e0):
  - Remove completely canvas-prebuilt as it does not seem to be used

## 62.1.1

- Updated dependencies
  [6dd86f5b07](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6dd86f5b07):
  - @atlaskit/icon@17.1.1
  - @atlaskit/theme@9.0.2
  - @atlaskit/section-message@4.0.0

## 62.1.0

- [minor][f120090dfe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f120090dfe):
  - Add GASv3 analytics to Emoji TypeAhead.

## 62.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

- Updated dependencies
  [7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - @atlaskit/util-service-support@4.0.3
  - @atlaskit/docs@8.0.0
  - @atlaskit/visual-regression@0.1.0
  - @atlaskit/analytics-next@5.0.0
  - @atlaskit/analytics@6.0.0
  - @atlaskit/button@13.0.0
  - @atlaskit/field-base@13.0.0
  - @atlaskit/icon@17.0.0
  - @atlaskit/layer@7.0.0
  - @atlaskit/section-message@3.0.0
  - @atlaskit/spinner@11.0.0
  - @atlaskit/theme@9.0.0
  - @atlaskit/tooltip@14.0.0
  - @atlaskit/editor-test-helpers@9.0.0
  - @atlaskit/elements-test-helpers@0.6.0
  - @atlaskit/util-data-test@12.0.0
  - @atlaskit/media-core@30.0.0

## 61.0.0

- Updated dependencies
  [a1192ef860](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1192ef860):
  - @atlaskit/editor-test-helpers@8.0.8
  - @atlaskit/util-data-test@11.1.9
  - @atlaskit/media-core@29.3.0

## 60.0.0

- Updated dependencies
  [e7292ab444](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7292ab444):
  - @atlaskit/editor-test-helpers@8.0.7
  - @atlaskit/util-data-test@11.1.8
  - @atlaskit/media-core@29.2.0

## 59.2.5

- [patch][d3cad2622e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d3cad2622e):
  - Removes babel-runtime in favour of @babel/runtime

## 59.2.4

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):
  - Bump tslib

## 59.2.3

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/button@12.0.3
  - @atlaskit/field-base@12.0.2
  - @atlaskit/icon@16.0.9
  - @atlaskit/section-message@2.0.3
  - @atlaskit/spinner@10.0.7
  - @atlaskit/tooltip@13.0.4
  - @atlaskit/theme@8.1.7

## 59.2.2

- [patch][3f28e6443c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f28e6443c):
  - @atlaskit/analytics-next-types is deprecated. Now you can use types for @atlaskit/analytics-next
    supplied from itself.

## 59.2.1

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/docs@7.0.2
  - @atlaskit/analytics-next@4.0.3
  - @atlaskit/icon@16.0.8
  - @atlaskit/section-message@2.0.2
  - @atlaskit/spinner@10.0.5
  - @atlaskit/theme@8.1.6
  - @atlaskit/tooltip@13.0.3
  - @atlaskit/media-core@29.1.4
  - @atlaskit/button@12.0.0

## 59.2.0

- [minor][b81d427d5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b81d427d5c):
  - ED-5373: Refactor emoji plugin to use new type ahead

## 59.1.1

- [patch][d13fad66df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13fad66df):
  - Enable esModuleInterop for typescript, this allows correct use of default exports

## 59.1.0

- [minor][ce6fec11a3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce6fec11a3):
  - code split for emoji

## 59.0.1

- [patch][3fa12076fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3fa12076fd):
  - Fix import statement in emoji analytics

## 59.0.0

- Updated dependencies
  [c2c36de22b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2c36de22b):
  - @atlaskit/editor-test-helpers@8.0.3
  - @atlaskit/util-data-test@11.1.5
  - @atlaskit/media-core@29.1.0

## 58.3.0

- [minor][fdc41108fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdc41108fa):
  - Updated analytics to modern form

## 58.2.0

- [minor][b0210d7ccc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0210d7ccc):
  - reset jest modules before hydration

## 58.1.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 58.1.0

- [minor][b684722884](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b684722884):
  - improvement of SSR tests and examples for Fabric Elements

## 58.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

- Updated dependencies
  [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - @atlaskit/docs@7.0.1
  - @atlaskit/icon@16.0.5
  - @atlaskit/section-message@2.0.1
  - @atlaskit/spinner@10.0.1
  - @atlaskit/theme@8.0.1
  - @atlaskit/tooltip@13.0.1
  - @atlaskit/i18n-tools@0.5.0
  - @atlaskit/button@11.0.0
  - @atlaskit/editor-test-helpers@8.0.0
  - @atlaskit/util-data-test@11.0.0
  - @atlaskit/util-service-support@4.0.0
  - @atlaskit/media-core@29.0.0

## 57.0.1

- Updated dependencies
  [7261577953](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7261577953):
  - @atlaskit/elements-test-helpers@0.3.0

## 57.0.0

- Updated dependencies
  [7ab3e93996](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7ab3e93996):
  - @atlaskit/editor-test-helpers@7.0.6
  - @atlaskit/util-data-test@10.2.5
  - @atlaskit/media-core@28.0.0

## 56.2.1

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/button@10.1.3
  - @atlaskit/icon@16.0.4
  - @atlaskit/util-data-test@10.2.3
  - @atlaskit/util-service-support@3.1.1
  - @atlaskit/media-core@27.2.3
  - @atlaskit/docs@7.0.0
  - @atlaskit/analytics@5.0.0
  - @atlaskit/field-base@12.0.0
  - @atlaskit/layer@6.0.0
  - @atlaskit/section-message@2.0.0
  - @atlaskit/spinner@10.0.0
  - @atlaskit/theme@8.0.0
  - @atlaskit/tooltip@13.0.0

## 56.2.0

- [minor][4072865c1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4072865c1c):
  - added SSR tests to task-decision

## 56.1.0

- [minor][36bb743af0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36bb743af0):
  - added/cleaned up ssr tests

## 56.0.0

- Updated dependencies
  [4aee5f3cec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4aee5f3cec):
  - @atlaskit/editor-test-helpers@7.0.2
  - @atlaskit/util-data-test@10.2.2
  - @atlaskit/media-core@27.2.0

## 55.1.0

- [minor][9ab9e467d2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ab9e467d2):
  - Bump version of typestyle for ssr compatibility

## 55.0.2

- [patch][2d691c1e48](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2d691c1e48):
  - Added aria labels to Emoji upload component

## 55.0.1

- Updated dependencies
  [4af5bd2a58](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4af5bd2a58):
  - @atlaskit/editor-test-helpers@7.0.0

## 55.0.0

- Updated dependencies
  [fc6164c8c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc6164c8c2):
  - @atlaskit/editor-test-helpers@6.3.22
  - @atlaskit/util-data-test@10.2.1
  - @atlaskit/media-core@27.1.0

## 54.1.0

- [minor][cf6799312a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cf6799312a):
  - Enable striter types for emoji package

## 54.0.0

- Updated dependencies
  [69c8d0c19c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69c8d0c19c):
  - @atlaskit/editor-test-helpers@6.3.17
  - @atlaskit/util-data-test@10.0.36
  - @atlaskit/media-core@27.0.0

## 53.0.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/button@10.1.2
  - @atlaskit/field-base@11.0.14
  - @atlaskit/section-message@1.0.16
  - @atlaskit/tooltip@12.1.15
  - @atlaskit/editor-test-helpers@6.3.13
  - @atlaskit/icon@16.0.0

## 53.0.0

- Updated dependencies
  [85d5d168fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/85d5d168fd):
  - @atlaskit/editor-test-helpers@6.3.12
  - @atlaskit/util-data-test@10.0.34
  - @atlaskit/media-core@26.2.0

## 52.0.0

- Updated dependencies [dadef80](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dadef80):
  - @atlaskit/editor-test-helpers@6.3.11
  - @atlaskit/util-data-test@10.0.33
  - @atlaskit/media-core@26.1.0

## 51.2.0

- [minor][6ef7a45](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6ef7a45):
  - FS-1230 New standalone emoji upload component added

## 51.1.0

- [minor][e60d7aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e60d7aa):
  - updated i18n translations

## 51.0.0

- Updated dependencies [cbb8cb5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cbb8cb5):
  - @atlaskit/editor-test-helpers@6.3.7
  - @atlaskit/util-data-test@10.0.31
  - @atlaskit/media-core@26.0.0

## 50.0.0

- Updated dependencies [72d37fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72d37fb):
  - @atlaskit/util-data-test@10.0.30
  - @atlaskit/media-core@25.0.0

## 49.1.0

- [patch][53cb129](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/53cb129):
  - show emoji preview error in a tooltip, render spinner outside button, css changes

- [minor][514790b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/514790b):
  - added i18n support to emoji

- [patch][686de31](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/686de31):
  - added maxWidth to other buttons

## 49.0.0

- Updated dependencies [b3738ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b3738ea):
  - @atlaskit/util-data-test@10.0.28
  - @atlaskit/media-core@24.7.0

## 48.0.2

- [patch][0f19693](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0f19693):
  - added tests for xregexp transformer, updated README and simplified code

- [patch][b789b3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b789b3a):
  - removed xregexp library dependency from emoji and mention components, added xregexp-transformer
    package to compile xregexp expressions to unicode charsets

## 48.0.1

- [patch][015fcd0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/015fcd0):
  - Adjusted unit tests to test for the bug noticed in FS-3259. Added multiple atlassian-ftfy emoji
    to test this, so updated a unit test to confirm that there are 14 Atlassian emoji, and also
    added an additional unit test to confirm that FS-3259 was corrected.

- [patch][18203e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18203e6):
  - FS-3259 Fixed bug that caused an emoji to be automatically inserted for a query including a
    closing colon even if there are multiple (an odd number specifically) emoji with an exact
    shortName match.

## 48.0.0

- Updated dependencies [80f765b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80f765b):
  - @atlaskit/util-data-test@10.0.26
  - @atlaskit/media-core@24.6.0

## 47.0.8

- [patch][b81da9b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b81da9b):
  - Fix typescript types to support strictFunctionTypes

## 47.0.7

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/analytics@4.0.7
  - @atlaskit/button@10.1.1
  - @atlaskit/field-base@11.0.13
  - @atlaskit/icon@15.0.2
  - @atlaskit/layer@5.0.10
  - @atlaskit/section-message@1.0.14
  - @atlaskit/spinner@9.0.13
  - @atlaskit/theme@7.0.1
  - @atlaskit/tooltip@12.1.13
  - @atlaskit/util-data-test@10.0.25
  - @atlaskit/util-service-support@3.0.5
  - @atlaskit/media-core@24.5.2
  - @atlaskit/docs@6.0.0

## 47.0.6

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/button@10.0.4
  - @atlaskit/field-base@11.0.12
  - @atlaskit/icon@15.0.1
  - @atlaskit/spinner@9.0.12
  - @atlaskit/tooltip@12.1.12
  - @atlaskit/theme@7.0.0

## 47.0.5

- [patch][31ac424](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/31ac424):
  - FS-1596 Changed sizes of example emojis in test00.

## 47.0.4

- [patch][90c4702](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/90c4702):
  - FS-1734 Removed the try it out section from Emoji and Mentions documentation pages to match
    other pages. The section only contained a link to the same page, so was essentially redundant
    and potentially confusing.

## 47.0.3

- [patch][3061b52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3061b52):
  - AK-5723 - adjust files in package.json to ensure correct publishing of dist/package.json

## 47.0.2

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/docs@5.2.2
  - @atlaskit/button@10.0.1
  - @atlaskit/field-base@11.0.11
  - @atlaskit/tooltip@12.1.11
  - @atlaskit/icon@15.0.0

## 47.0.1

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/docs@5.2.1
  - @atlaskit/icon@14.6.1
  - @atlaskit/spinner@9.0.11
  - @atlaskit/theme@6.2.1
  - @atlaskit/tooltip@12.1.10
  - @atlaskit/media-core@24.5.1
  - @atlaskit/button@10.0.0

## 47.0.0

- Updated dependencies [7e8b4b9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7e8b4b9):
  - @atlaskit/util-data-test@10.0.21
  - @atlaskit/media-core@24.5.0

## 46.0.1

- [patch][49a2a58](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49a2a58):
  - Use onClick from button in emoji

## 46.0.0

- Updated dependencies [2c21466](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2c21466):
  - @atlaskit/util-data-test@10.0.20
  - @atlaskit/media-core@24.4.0

## 45.0.4

- [patch][36c362f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36c362f):
  - FS-3174 - Fix usage of gridSize() and borderRadius()

## 45.0.3

- [patch][527b954](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/527b954):
  - FS-3174 - Remove usage of util-shared-styles from elements components

## 45.0.2

- [patch] Tweak emoji tests to work better with newest EmojiOne v4 metadata
  [c034007](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c034007)

## 45.0.1

- [patch] Move canvas-prebuilt to devDep
  [7c3512e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c3512e)

## 45.0.0

- [major] Updated dependencies
  [b1ce691](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1ce691)
  - @atlaskit/util-data-test@10.0.16
  - @atlaskit/media-core@24.3.0

## 44.0.0

- [major] Updated dependencies
  [2afa60d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2afa60d)
  - @atlaskit/util-data-test@10.0.14
  - @atlaskit/media-core@24.2.0

## 43.0.0

- [patch] Deprecate context.uploadFile & context.getFile. Instead context.file.upload &
  context.file.getFileState should be used; media-store's uploadFile function now takes MediaStore
  as a second argument, not MediaApiConfig
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [major] Updated dependencies
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [major] Updated dependencies
  [3302d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3302d51)
  - @atlaskit/util-data-test@10.0.12
  - @atlaskit/media-core@24.1.0

## 42.0.2

- [patch] Remove ua-parser-js to save some pageweight
  [cf18b9f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cf18b9f)

## 42.0.1

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/docs@5.0.8
  - @atlaskit/button@9.0.13
  - @atlaskit/field-base@11.0.8
  - @atlaskit/tooltip@12.1.1
  - @atlaskit/icon@14.0.0

## 42.0.0

- [major] Update RXJS dependency to ^5.5.0
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
- [major] Updated dependencies
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
  - @atlaskit/util-data-test@10.0.10
  - @atlaskit/media-core@24.0.0

## 41.0.1

- [patch] FS-1583 size placeholders in picker to square
  [a836b20](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a836b20)

## 41.0.0

- [major] Updated dependencies
  [6e1d642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e1d642)
  - @atlaskit/util-data-test@10.0.9
  - @atlaskit/media-core@23.2.0

## 40.0.2

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies
  [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
  - @atlaskit/media-core@23.1.1

## 40.0.1

- [patch] FS-2941 Stop using Request object and upgrade fetch-mock
  [dff332a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dff332a)

## 40.0.0

- [major] Updated dependencies
  [7545979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7545979)
  - @atlaskit/util-data-test@10.0.8
  - @atlaskit/media-core@23.1.0

## 39.1.1

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/util-data-test@10.0.7

## 39.1.0

- [minor] FS-2892 add code splitting to emoji components
  [dd91bcf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd91bcf)
- [none] Updated dependencies
  [dd91bcf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd91bcf)

## 39.0.4

- [patch] Updated dependencies
  [df22ad8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df22ad8)
  - @atlaskit/theme@6.0.0
  - @atlaskit/tooltip@12.0.9
  - @atlaskit/spinner@9.0.6
  - @atlaskit/icon@13.2.5
  - @atlaskit/field-base@11.0.5
  - @atlaskit/button@9.0.6
  - @atlaskit/docs@5.0.6

## 39.0.3

- [patch] FS-2819 use aria-label as selector rather than closest
  [84a7235](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84a7235)
- [none] Updated dependencies
  [84a7235](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84a7235)

## 39.0.2

- [patch] Update emoji examples to use valid emoji in test data
  [62ebfd7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/62ebfd7)
- [none] Updated dependencies
  [62ebfd7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/62ebfd7)
  - @atlaskit/util-data-test@10.0.6

## 39.0.1

- [patch] update the dependency of react-dom to 16.4.2 due to vulnerability in previous versions
  read https://reactjs.org/blog/2018/08/01/react-v-16-4-2.html for details
  [a4bd557](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a4bd557)
- [none] Updated dependencies
  [a4bd557](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a4bd557)
  - @atlaskit/util-data-test@10.0.4
  - @atlaskit/tooltip@12.0.5
  - @atlaskit/field-base@11.0.3
  - @atlaskit/button@9.0.5
  - @atlaskit/theme@5.1.3
  - @atlaskit/spinner@9.0.5
  - @atlaskit/layer@5.0.4
  - @atlaskit/analytics@4.0.4
  - @atlaskit/icon@13.2.4

## 39.0.0

- [patch] Synchronous property "serviceHost" as part of many Interfaces in media components (like
  MediaApiConfig) is removed and replaced with asynchronous "baseUrl" as part of Auth object.
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
- [none] Updated dependencies
  [597e0bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/597e0bd)
  - @atlaskit/util-data-test@10.0.3
- [none] Updated dependencies
  [61df453](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/61df453)
  - @atlaskit/util-data-test@10.0.3
- [none] Updated dependencies
  [812a39c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/812a39c)
  - @atlaskit/util-data-test@10.0.3
- [none] Updated dependencies
  [c8eb097](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8eb097)
  - @atlaskit/util-data-test@10.0.3
- [major] Updated dependencies
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
  - @atlaskit/media-core@23.0.0
  - @atlaskit/util-data-test@10.0.3

## 38.0.5

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/util-data-test@10.0.2
  - @atlaskit/tooltip@12.0.4
  - @atlaskit/icon@13.2.2
  - @atlaskit/button@9.0.4
  - @atlaskit/media-core@22.2.1
  - @atlaskit/theme@5.1.2
  - @atlaskit/spinner@9.0.4
  - @atlaskit/docs@5.0.2
  - @atlaskit/util-service-support@3.0.1
  - @atlaskit/layer@5.0.3
  - @atlaskit/analytics@4.0.3
  - @atlaskit/field-base@11.0.2

## 38.0.4

- [patch] FS-2111 Code review feedback
  [cf930e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cf930e3)
- [patch] Fix emoji picker focus issue for IE11
  [ce6eb48](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce6eb48)
- [none] Updated dependencies
  [cf930e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cf930e3)
- [none] Updated dependencies
  [ce6eb48](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce6eb48)

## 38.0.3

- [patch] FS-2819 fix typechecking of target element
  [8edc3a2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8edc3a2)
- [none] Updated dependencies
  [8edc3a2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8edc3a2)

## 38.0.2

- [patch] FS-2819 use internal version of closest
  [1cd9438](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1cd9438)
- [none] Updated dependencies
  [1cd9438](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1cd9438)

## 38.0.1

- [patch] Updated dependencies
  [e6b1985](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6b1985)
  - @atlaskit/tooltip@12.0.0
  - @atlaskit/icon@13.1.1

## 38.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/field-base@11.0.0
  - @atlaskit/button@9.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/util-service-support@3.0.0
  - @atlaskit/layer@5.0.0
  - @atlaskit/analytics@4.0.0
  - @atlaskit/icon@13.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/field-base@11.0.0
  - @atlaskit/button@9.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/util-service-support@3.0.0
  - @atlaskit/layer@5.0.0
  - @atlaskit/analytics@4.0.0
  - @atlaskit/icon@13.0.0

## 37.0.2

- [patch] Move emoji tests [0c6d1c7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c6d1c7)
- [none] Updated dependencies
  [0c6d1c7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c6d1c7)

## 37.0.1

- [patch] Move the tests under src and club the tests under unit, integration and visual regression
  [f1a9069](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a9069)
- [none] Updated dependencies
  [f1a9069](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a9069)
  - @atlaskit/util-service-support@2.0.12
  - @atlaskit/util-data-test@9.1.18

## 37.0.0

- [major] FS-2011 change EmojiRepository to use CategoryId
  [f897c79](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f897c79)
- [minor] FS-2011 fix scroll to user custom upload section
  [cacf096](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cacf096)
- [none] Updated dependencies
  [f897c79](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f897c79)
  - @atlaskit/util-data-test@9.1.17
- [none] Updated dependencies
  [cacf096](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cacf096)
  - @atlaskit/util-data-test@9.1.17

## 36.0.2

- [none] Updated dependencies
  [8c711bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8c711bd)
- [patch] Updated dependencies
  [42ee1ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42ee1ea)
  - @atlaskit/media-core@21.0.0

## 36.0.1

- [patch] Updated dependencies
  [8d5053e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8d5053e)
  - @atlaskit/media-picker@8.1.6
  - @atlaskit/util-data-test@9.1.15

## 36.0.0

- [major] remove MediaPicker and use media-core to upload files
  [0cf2f52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0cf2f52)
- [patch] Updated dependencies
  [0cf2f52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0cf2f52)
  - @atlaskit/util-data-test@9.1.14

## 35.1.4

- [patch] Updated dependencies
  [c57e9c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c57e9c1)
  - @atlaskit/media-picker@8.1.4
  - @atlaskit/media-core@20.0.0

## 35.1.3

- [patch] FS-2056 defer input focus in EmojiPickerListSearch
  [b062ab4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b062ab4)
- [none] Updated dependencies
  [b062ab4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b062ab4)

## 35.1.2

- [patch] Updated dependencies
  [cdba8b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cdba8b3)
  - @atlaskit/spinner@8.0.0
  - @atlaskit/media-picker@8.1.3
  - @atlaskit/field-base@10.1.3
  - @atlaskit/button@8.2.3

## 35.1.1

- [patch] Clean Changelogs - remove duplicates and empty entries
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- [none] Updated dependencies
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
  - @atlaskit/media-picker@8.1.2
  - @atlaskit/util-data-test@9.1.13
  - @atlaskit/media-core@19.1.3
  - @atlaskit/tooltip@10.2.1
  - @atlaskit/field-base@10.1.2
  - @atlaskit/button@8.1.2
  - @atlaskit/theme@4.0.4
  - @atlaskit/layer@4.0.3
  - @atlaskit/spinner@7.0.2
  - @atlaskit/icon@12.1.2

## 35.1.0

- [none] Updated dependencies
  [7217164](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7217164)
  - @atlaskit/util-data-test@9.1.11

## 35.0.7

- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/media-picker@8.0.0
  - @atlaskit/util-data-test@9.1.10
  - @atlaskit/media-core@19.0.0
  - @atlaskit/tooltip@10.0.0
  - @atlaskit/icon@12.0.0
  - @atlaskit/field-base@10.0.0
  - @atlaskit/button@8.0.0
  - @atlaskit/theme@4.0.0
  - @atlaskit/spinner@6.0.0
  - @atlaskit/docs@4.0.0
  - @atlaskit/util-service-support@2.0.8
  - @atlaskit/layer@4.0.0
  - @atlaskit/analytics@3.0.2

## 35.0.6

- [patch] Updated dependencies
  [1c87e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c87e5a)
  - @atlaskit/media-picker@7.0.6
  - @atlaskit/util-data-test@9.1.9

## 35.0.5

- [patch] Updated dependencies
  [5ee48c4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ee48c4)
  - @atlaskit/media-picker@7.0.5
  - @atlaskit/media-core@18.1.2

## 35.0.4

- [patch] FS-1954 fix emoji remove button truncation
  [5ed86f9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ed86f9)
- [none] Updated dependencies
  [5ed86f9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ed86f9)

## 35.0.3

- [patch] FS-1206 remove AtlassianEmojiMigrationResource
  [0edc6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0edc6c8)
- [none] Updated dependencies
  [0edc6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0edc6c8)

## 35.0.2

- [patch] FS-1904 add support for emoji with ascii starting with (
  [c83d567](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c83d567)
- [none] Updated dependencies
  [c83d567](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c83d567)
  - @atlaskit/util-data-test@9.1.5

## 35.0.1

- [patch] Updated dependencies
  [bd26d3c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd26d3c)
  - @atlaskit/media-picker@7.0.1
  - @atlaskit/media-core@18.1.1

## 35.0.0

- [major] media-picker: <All but popup picker>.emitUploadEnd second argument shape has changed from
  MediaFileData to FileDetails; `upload-end` event payload body shape changed from MediaFileData to
  FileDetails; All the media pickers config now have new property `useNewUploadService: boolean`
  (false by default); popup media-picker .cancel can't be called with no argument, though types does
  allow for it; `File` is removed; --- media-store: MediaStore.createFile now has a required
  argument of type MediaStoreCreateFileParams; MediaStore.copyFileWithToken new method; uploadFile
  method result type has changed from just a promise to a UploadFileResult type; ---
  media-test-helpers: mediaPickerAuthProvider argument has changed from a component instance to just
  a boolean authEnvironment;
  [84f6f91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84f6f91)
- [none] Updated dependencies
  [febc44d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/febc44d)
  - @atlaskit/util-data-test@9.1.4
- [none] Updated dependencies
  [714ab32](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/714ab32)
  - @atlaskit/util-data-test@9.1.4
- [major] Updated dependencies
  [84f6f91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84f6f91)
  - @atlaskit/media-core@18.1.0
  - @atlaskit/util-data-test@9.1.4
  - @atlaskit/media-picker@7.0.0
- [major] Updated dependencies
  [9041d71](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9041d71)
  - @atlaskit/media-core@18.1.0
  - @atlaskit/util-data-test@9.1.4
  - @atlaskit/media-picker@7.0.0

## 34.2.1

- [patch] FS-1976 sort emojis based on order property
  [70de5fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/70de5fc)
- [none] Updated dependencies
  [70de5fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/70de5fc)

## 34.2.0

- [patch] FS-1580 add new atlassian emoji
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
- [minor] FS-1580 add new Atlassian emoji
  [89146bf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/89146bf)
- [none] Updated dependencies
  [8fd4dd1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8fd4dd1)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [74f84c6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/74f84c6)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [92cdf83](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/92cdf83)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [4151cc5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4151cc5)
  - @atlaskit/util-data-test@9.1.3
- [patch] Updated dependencies
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
  - @atlaskit/util-data-test@9.1.3
  - @atlaskit/icon@11.3.0
  - @atlaskit/media-picker@6.0.5
  - @atlaskit/tooltip@9.2.1
  - @atlaskit/field-base@9.0.3
  - @atlaskit/media-core@18.0.3
  - @atlaskit/button@7.2.5
  - @atlaskit/theme@3.2.2
  - @atlaskit/spinner@5.0.2
  - @atlaskit/docs@3.0.4
  - @atlaskit/util-service-support@2.0.7
  - @atlaskit/layer@3.1.1
  - @atlaskit/analytics@3.0.1
- [patch] Updated dependencies
  [89146bf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/89146bf)
  - @atlaskit/util-data-test@9.1.3

## 34.1.9

- [patch] FS-1860 Fix site emoji stuck in a bad state
  [bf8622c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bf8622c)

## 34.1.6

- [patch] Expose the EmojiResourceConfig interface
  [3015b9d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3015b9d)

## 34.1.1

- [patch] Fixed flex issue in IE11
  [137d8bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/137d8bd)
- [patch] Improve custom emoji upload failure and waiting experience
  [1ab5945](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1ab5945)

## 34.1.0

- [minor] FS-1660 emoji upload preview uses new design
  [52a8dd9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/52a8dd9)

## 34.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 33.0.2

- [patch] FS-1853 custom category button scrolls to Your Uploads if present
  [f42e14e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f42e14e)

## 33.0.1

- [patch] code clean up [6c1c0a0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6c1c0a0)
- [patch] custom emoji pre-upload file validation for invalid image and files over 1Mb
  [86244f5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86244f5)

## 33.0.0

- [major] FS-1658 deleteSiteEmoji and getCurrentUser are required for EmojiProvider implementation
  [ecec57f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecec57f)

## 32.0.0

- [major] FS-1697 move elements packages to use util-data-test for test data
  [deb820a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/deb820a)

## 31.1.23

- [patch] Fix painting issue after scrolling to top of emoji list
  [debbe10](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/debbe10)

## 31.1.22

- [patch] Add "sideEffects: false" to AKM2 packages to allow consumer's to tree-shake
  [c3b018a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3b018a)

## 31.1.20

- [patch] FS-1843 fix incorrect emoji category
  [36473a8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36473a8)

## 31.1.19

- [patch] code split MediaEditor in MediaPicker
  [bdc395a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bdc395a)

## 31.1.16

- [patch] FS-1834 check for undefined repository in EmojiResource
  [c97751f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c97751f)

## 31.1.13

- [patch] add guard condition for nullable function emojiProvider.getCurrentUser
  [b8780e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b8780e4)

## 31.1.12

- [patch] Update links in documentation
  [c4f7497](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c4f7497)

## 31.1.10

- [patch] code clean up [b6ecb4a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b6ecb4a)
- [patch] kept currentUser attribute consistent in all places, fixed typescript errors
  [6f375f0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6f375f0)
- [patch] added implementation for missing ES6 findIndex function
  [3ead412](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3ead412)
- [patch] removed service-data-site.json
  [653f2df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/653f2df)
- [patch] user parameter renamed to currentUser, user custom group logic moved to
  EmojiPickerList.buildGroups, tests added
  [7796a7c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7796a7c)
- [patch] render user custom emoji separately
  [18f45ff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18f45ff)

## 31.1.8

- [patch] show custom emojis regardless of upload support
  [efc7e9a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/efc7e9a)

## 31.1.7

- [patch] removed UploadingEmojiResource.isCustomCategoryRequired function
  [9370179](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9370179)
- [patch] only scroll to custom category after adding the emoji, fixed MockEmojiResource to not
  render custom category header if there is no custom emoji
  [22bc389](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/22bc389)
- [patch] refactored tests [d9e3745](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d9e3745)
- [patch] show "add custom emoji" button if user moves mouse away from Footer area
  [38a1c1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/38a1c1c)
- [patch] Fixed typescript error
  [26d187a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/26d187a)
- [patch] added unit tests for EmojiPreview component
  [e136dff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e136dff)
- [patch] New UX button for adding a custom emoji
  [e86d2f4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e86d2f4)

## 31.1.6

- [patch] fix mention and emoji bug related to MutationObserver API
  [dd0a69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd0a69c)

## 31.1.3

- [patch] IE11 does not calculate emoji picker width correctly so give it a min-width explicitly.
  [95bbc84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/95bbc84)

## 31.1.2

- [patch] updated the repository url to https://bitbucket.org/atlassian/atlaskit-mk-2
  [1e57e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e57e5a)

## 31.1.1

- [patch] fixed typescript errors
  [fe6676e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fe6676e)
- [patch] added analytics to emoji picker
  [d9d4fb2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d9d4fb2)

## 31.1.0

- [minor] FS-1649 move emoji to mk-2
  [6953ac1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6953ac1)

## 31.0.8 (2018-01-10)

- bug fix; added nbsp to emoji sprite spans to allow for selection at start of paragraph (issues
  closed: fs-1622) ([77d6ca0](https://bitbucket.org/atlassian/atlaskit/commits/77d6ca0))

## 31.0.7 (2018-01-05)

- bug fix; fix missing window when using emoji in node.js code
  ([136b0c5](https://bitbucket.org/atlassian/atlaskit/commits/136b0c5))

## 31.0.6 (2018-01-04)

- bug fix; fS-1600 Code review remark
  ([458577d](https://bitbucket.org/atlassian/atlaskit/commits/458577d))
- bug fix; fS-1600 Change lifecycle methods used to avoid rerender when possible
  ([51f14a1](https://bitbucket.org/atlassian/atlaskit/commits/51f14a1))

## 31.0.5 (2018-01-02)

- bug fix; update util-service-support dependency to 2.0.3 (issues closed: fs-1091)
  ([593da96](https://bitbucket.org/atlassian/atlaskit/commits/593da96))

## 31.0.4 (2017-12-21)

- bug fix; use memorycachestrategy for ie
  ([2801cfd](https://bitbucket.org/atlassian/atlaskit/commits/2801cfd))

## 31.0.3 (2017-12-20)

- bug fix; fS-1588 force edge to use memorycachestrategy (issues closed: fs-1588)
  ([8b2224c](https://bitbucket.org/atlassian/atlaskit/commits/8b2224c))

## 31.0.2 (2017-12-19)

- bug fix; fix publishing of emoji component (issues closed: fs-1591)
  ([676cb72](https://bitbucket.org/atlassian/atlaskit/commits/676cb72))

## 31.0.1 (2017-12-19)

- bug fix; fS-1584 fix high res emoji rendering in firefox and edge (issues closed: fs-1584)
  ([7ec1e3b](https://bitbucket.org/atlassian/atlaskit/commits/7ec1e3b))

## 31.0.0 (2017-12-14)

- breaking; property fitHeight removed in favor of size property in EmojiPlaceholder
  ([fedf004](https://bitbucket.org/atlassian/atlaskit/commits/fedf004))
- breaking; removed redundant prop fitToHeight in EmojiPlaceholder
  ([fedf004](https://bitbucket.org/atlassian/atlaskit/commits/fedf004))

## 30.3.8 (2017-12-13)

- bug fix; atlassianEmojiMigrationResource does not resolve atlassian emojis by id (issues closed:
  fs-1557) ([1bfc13c](https://bitbucket.org/atlassian/atlaskit/commits/1bfc13c))

## 30.3.7 (2017-12-08)

- bug fix; fS-1504 Fix lint error
  ([64563cf](https://bitbucket.org/atlassian/atlaskit/commits/64563cf))
- bug fix; fS-1504: Delete emoji tooltip style
  ([07e6300](https://bitbucket.org/atlassian/atlaskit/commits/07e6300))
- bug fix; fS-1504 Use tooltip component instead of css solution
  ([fde67b6](https://bitbucket.org/atlassian/atlaskit/commits/fde67b6))

## 30.3.6 (2017-12-05)

- bug fix; fixed typescript error in unit test
  ([a4dceec](https://bitbucket.org/atlassian/atlaskit/commits/a4dceec))
- bug fix; removed circular dependency on constant defaultListLimit
  ([1978b73](https://bitbucket.org/atlassian/atlaskit/commits/1978b73))
- bug fix; fixed EmojiPlaceHolder height for big emoji to fix stride scrolling bug
  ([06638c5](https://bitbucket.org/atlassian/atlaskit/commits/06638c5))

## 30.3.5 (2017-11-28)

- bug fix; upgrade all atlaskit dependencies (issues closed: fs-1526)
  ([8dac2d2](https://bitbucket.org/atlassian/atlaskit/commits/8dac2d2))
- bug fix; use theme package instead of util-shared-styles (issues closed: fs-1526)
  ([45d7bb9](https://bitbucket.org/atlassian/atlaskit/commits/45d7bb9))

## 30.3.4 (2017-11-28)

- bug fix; fixed typescript errors in emoji
  ([8619a6e](https://bitbucket.org/atlassian/atlaskit/commits/8619a6e))
- bug fix; fS-1518 requests higher res image on error (issues closed: fs-1518)
  ([63ef0bd](https://bitbucket.org/atlassian/atlaskit/commits/63ef0bd))

## 30.3.3 (2017-11-22)

- bug fix; big emoji scrolling issue fixed (issues closed: fs-1512)
  ([b715731](https://bitbucket.org/atlassian/atlaskit/commits/b715731))

## 30.3.2 (2017-11-20)

- bug fix; make emoji react 16 compatible (issues closed: ed-3181)
  ([9ca27d8](https://bitbucket.org/atlassian/atlaskit/commits/9ca27d8))

## 30.3.1 (2017-11-17)

- bug fix; fix more cases of classname useage
  ([7fd79d4](https://bitbucket.org/atlassian/atlaskit/commits/7fd79d4))
- bug fix; prefix global classnames to prevent product conflicts (issues closed: fs-1474)
  ([b5cccae](https://bitbucket.org/atlassian/atlaskit/commits/b5cccae))

## 30.3.0 (2017-11-17)

- feature; upgrade version of mediapicker to 11.1.6 and media-core to 11.0.0 across packages
  ([aaa7aa0](https://bitbucket.org/atlassian/atlaskit/commits/aaa7aa0))

## 30.2.0 (2017-11-09)

- feature; added optional alternateRepresentation field to EmojiDescription for using higher r
  ([624210a](https://bitbucket.org/atlassian/atlaskit/commits/624210a))

## 30.1.6 (2017-10-31)

- bug fix; fixed mpConfig in SiteEmojiResource
  ([bd01a52](https://bitbucket.org/atlassian/atlaskit/commits/bd01a52))

## 30.1.5 (2017-10-25)

- bug fix; fixed sizing of emoji in upload preview (issues closed: fs-1441)
  ([d69a2b2](https://bitbucket.org/atlassian/atlaskit/commits/d69a2b2))

## 30.1.4 (2017-10-24)

- bug fix; bumped mediapicker to v10 (issues closed: fs-1443)
  ([de8a306](https://bitbucket.org/atlassian/atlaskit/commits/de8a306))

## 30.1.3 (2017-10-22)

- bug fix; update styled component dependency and react peerDep
  ([39f3286](https://bitbucket.org/atlassian/atlaskit/commits/39f3286))

## 30.1.2 (2017-10-20)

- bug fix; simplify positioning of tooltip css.
  ([d1d2c2e](https://bitbucket.org/atlassian/atlaskit/commits/d1d2c2e))
- bug fix; change animation to slide up (issues closed: fs-1413)
  ([0cf80c9](https://bitbucket.org/atlassian/atlaskit/commits/0cf80c9))
- bug fix; adjusted positioning for tooltip on emojis of variable sizes
  ([cde6bf0](https://bitbucket.org/atlassian/atlaskit/commits/cde6bf0))
- bug fix; updated placeholder to fit with square design
  ([c73c8f0](https://bitbucket.org/atlassian/atlaskit/commits/c73c8f0))

## 30.1.1 (2017-10-11)

- bug fix; fS-1360 Loading emojis for the first time uses more than 1 network call even for the
  ([866a41f](https://bitbucket.org/atlassian/atlaskit/commits/866a41f))

## 30.1.0 (2017-10-10)

- bug fix; emoji rendered with set width and height to reduce reflows (issues closed: fs-1156)
  ([4a2a3b9](https://bitbucket.org/atlassian/atlaskit/commits/4a2a3b9))
- feature; allow size of emoji to be overridden (issues closed: fs-1156)
  ([98cd503](https://bitbucket.org/atlassian/atlaskit/commits/98cd503))

## 30.0.0 (2017-10-05)

- bug fix; fix typescript errors
  ([c577c6e](https://bitbucket.org/atlassian/atlaskit/commits/c577c6e))
- breaking; EmojiResource and EmojiRepository implement addUnknownEmoji rather than addCustomEmoji
  ([f82b6ae](https://bitbucket.org/atlassian/atlaskit/commits/f82b6ae))
- breaking; unknown emojis of any type can be resolved and added to the repository (issues closed:
  fs-1404) ([f82b6ae](https://bitbucket.org/atlassian/atlaskit/commits/f82b6ae))
- bug fix; query auto converts to emoji on exact unique shortname match (issues closed: fs-1381)
  ([c16eb18](https://bitbucket.org/atlassian/atlaskit/commits/c16eb18))

## 29.1.1 (2017-09-27)

- bug fix; fS-1348 preview displays correct img (issues closed: fs-1348)
  ([6b0d167](https://bitbucket.org/atlassian/atlaskit/commits/6b0d167))

## 29.1.0 (2017-09-25)

- bug fix; emoji picker displays people emojis after frequent (issues closed: fs-1340)
  ([f2a089e](https://bitbucket.org/atlassian/atlaskit/commits/f2a089e))
- feature; return creator user Id and created data in EmojiDescription (optionally) (issues closed:
  fs-1328) ([7949ff4](https://bitbucket.org/atlassian/atlaskit/commits/7949ff4))

## 29.0.4 (2017-09-22)

- bug fix; removed reference to selectedCategory
  ([7319aa2](https://bitbucket.org/atlassian/atlaskit/commits/7319aa2))
- bug fix; export props and state of emojipickerlist
  ([3c2dde2](https://bitbucket.org/atlassian/atlaskit/commits/3c2dde2))
- bug fix; fS-1349 refactor selectedCategory resolution logic in picker (issues closed: fs-1349)
  ([10c7487](https://bitbucket.org/atlassian/atlaskit/commits/10c7487))

## 29.0.3 (2017-09-22)

- bug fix; remove code splitting from emoji
  ([94a5901](https://bitbucket.org/atlassian/atlaskit/commits/94a5901))

## 29.0.2 (2017-09-21)

- bug fix; shows tone selector by default in preview (issues closed: fs-1346)
  ([d4fbaf8](https://bitbucket.org/atlassian/atlaskit/commits/d4fbaf8))
- bug fix; fS-1297 picker row to fit emoji if custom is uploaded (issues closed: fs-1297)
  ([cf42328](https://bitbucket.org/atlassian/atlaskit/commits/cf42328))

## 29.0.1 (2017-09-19)

- bug fix; code splitted mediapicker in emoji package (issues closed: ed-2776)
  ([8649f12](https://bitbucket.org/atlassian/atlaskit/commits/8649f12))

## 29.0.0 (2017-09-18)

- breaking; EmojiProvider.calculateDynamicCategories() now returns a Promise<string[]> instead of
  string[](<[c19395f](https://bitbucket.org/atlassian/atlaskit/commits/c19395f)>)
- breaking; a few bug fixes around emoji upload plus Atlassian icon change. (issues closed: fs-1271)
  ([c19395f](https://bitbucket.org/atlassian/atlaskit/commits/c19395f))

## 28.0.2 (2017-09-13)

- bug fix; fixed typescript errors
  ([db466da](https://bitbucket.org/atlassian/atlaskit/commits/db466da))

## 28.0.1 (2017-09-11)

- bug fix; some of the support classes did not implement EmojiProvider interface properly.
  ([ab68a91](https://bitbucket.org/atlassian/atlaskit/commits/ab68a91))
- bug fix; frequently used emoji should include skin-tone modifier (issues closed: fs-1331)
  ([1b48b4a](https://bitbucket.org/atlassian/atlaskit/commits/1b48b4a))

## 28.0.0 (2017-09-08)

- bug fix; fS-1359 siteEmojiResource.findEmoji only returns emojis of type CUSTOM (issues closed:
  fs-1359) ([cf222de](https://bitbucket.org/atlassian/atlaskit/commits/cf222de))
- feature; deleting an emoji removes all references to it from the EmojiRepository
  ([70f105b](https://bitbucket.org/atlassian/atlaskit/commits/70f105b))
- breaking; EmojiResource must implement deleteSiteEmoji functioon
  ([cf45944](https://bitbucket.org/atlassian/atlaskit/commits/cf45944))
- breaking; fS-1194 add deleteSiteEmoji to EmojiResource
  ([cf45944](https://bitbucket.org/atlassian/atlaskit/commits/cf45944))

## 27.1.0 (2017-09-06)

- feature; only allow upload if the MediaEmojiResource was able to retrieve an upload token (issues
  closed: fs-1338) ([b7c085a](https://bitbucket.org/atlassian/atlaskit/commits/b7c085a))
- bug fix; added a story using a proper EmojiResource for testing
  ([2614b8f](https://bitbucket.org/atlassian/atlaskit/commits/2614b8f))

## 27.0.5 (2017-09-05)

- bug fix; we need to make sure the component is not unmounted before we use this.setState in p
  (issues closed: ed-2448) ([b3301ea](https://bitbucket.org/atlassian/atlaskit/commits/b3301ea))

## 27.0.4 (2017-09-01)

- bug fix; changed prop type passed into LoadingEmojiComponent
  ([93cf9e3](https://bitbucket.org/atlassian/atlaskit/commits/93cf9e3))

## 27.0.3 (2017-09-01)

- bug fix; fix size of placeholders in emoji picker.
  ([b5c5a02](https://bitbucket.org/atlassian/atlaskit/commits/b5c5a02))

## 27.0.2 (2017-08-29)

- bug fix; prevent default on category buttons (issues closed: fs-1320)
  ([976e395](https://bitbucket.org/atlassian/atlaskit/commits/976e395))

## 27.0.1 (2017-08-29)

- bug fix; added external story to test AtlassianEmojiMigrationResource behaviour
  ([ec6a355](https://bitbucket.org/atlassian/atlaskit/commits/ec6a355))

## 27.0.0 (2017-08-24)

- feature; add tests for the frequent emoji in the EmojiPicker.
  ([5b176d0](https://bitbucket.org/atlassian/atlaskit/commits/5b176d0))
- bug fix; ensure only 16 frequent emoji are shown and they are at top of picker
  ([038b6eb](https://bitbucket.org/atlassian/atlaskit/commits/038b6eb))
- breaking; EmojiProvider implementations need to implement a new method: getFrequentlyUsed.
  ([84b7c6c](https://bitbucket.org/atlassian/atlaskit/commits/84b7c6c))
- breaking; show frequently used emoji in the EmojiPicker. (issues closed: fs-1095)
  ([84b7c6c](https://bitbucket.org/atlassian/atlaskit/commits/84b7c6c))
- breaking; EmojiRepository search now applies a default sort unless you specifically set a
  parameter to prevent ([4f21e3c](https://bitbucket.org/atlassian/atlaskit/commits/4f21e3c))
- breaking; sort the default emoji presented in the typeahead so that the most frequently used
  (issues closed: fs-1094) ([4f21e3c](https://bitbucket.org/atlassian/atlaskit/commits/4f21e3c))

## 26.0.2 (2017-08-21)

- bug fix; no longer chain calls to mediapicker (no longer supported).
  ([14b4e6c](https://bitbucket.org/atlassian/atlaskit/commits/14b4e6c))
- bug fix; bump media picker and other dependencies to align with editor-core
  ([d3c9668](https://bitbucket.org/atlassian/atlaskit/commits/d3c9668))

## 26.0.1 (2017-08-14)

- bug fix; publish only javascript files in dist/
  ([367736a](https://bitbucket.org/atlassian/atlaskit/commits/367736a))

## 26.0.0 (2017-08-13)

- feature; unit tests for the frequency in search work.
  ([ab28372](https://bitbucket.org/atlassian/atlaskit/commits/ab28372))
- breaking; The usageTracker property is moved from EmojiResource. If you subclassed EmojiResource
  and relied on ([b495c56](https://bitbucket.org/atlassian/atlaskit/commits/b495c56))
- breaking; ensure frequently used emoji are boosted in search results in the typeahead and pick
  (issues closed: fs-1213) ([b495c56](https://bitbucket.org/atlassian/atlaskit/commits/b495c56))

## 25.0.0 (2017-08-10)

- bug fix; fix .npm-ingore for fabric ts packages.
  ([f6f2edd](https://bitbucket.org/atlassian/atlaskit/commits/f6f2edd))
- bug fix; bumped emoji to next latest version
  ([79b61ba](https://bitbucket.org/atlassian/atlaskit/commits/79b61ba))
- breaking; EmojiSearchResult no longer has categories field
  ([cbc47eb](https://bitbucket.org/atlassian/atlaskit/commits/cbc47eb))
- breaking; categorySelector inserts non-standard categories dynamically (issues closed: fs-1201)
  ([cbc47eb](https://bitbucket.org/atlassian/atlaskit/commits/cbc47eb))
- feature; atlassianEmojiMigrationResource removes Atlassian emojis that have a corresponding
  (issues closed: fs-1200) ([a95ef0c](https://bitbucket.org/atlassian/atlaskit/commits/a95ef0c))

## 23.0.1 (2017-08-10)

- bug fix; release imports up into src fail in dist
  ([9846bc5](https://bitbucket.org/atlassian/atlaskit/commits/9846bc5))

## 23.0.0 (2017-08-09)

- bug fix; make the typeahead and picker call Provider.recordSelection by default
  ([c801f20](https://bitbucket.org/atlassian/atlaskit/commits/c801f20))
- bug fix; change how skin tone variations are converted back to their 'base' emoji
  ([ef6fbf3](https://bitbucket.org/atlassian/atlaskit/commits/ef6fbf3))
- bug fix; fixed a bug where the storybook update was happening before the usage had been recor
  ([eeedf56](https://bitbucket.org/atlassian/atlaskit/commits/eeedf56))
- breaking; EmojiResource.recordSelection now returns a resolved Promise rather than a rejected
  Promise when ([e7680d0](https://bitbucket.org/atlassian/atlaskit/commits/e7680d0))
- breaking; keep track of selected emoji so we know most frequently used. (issues closed: fs-1212)
  ([e7680d0](https://bitbucket.org/atlassian/atlaskit/commits/e7680d0))

## 22.3.1 (2017-07-27)

- fix; ensure :sweat_smile: is in emoji test data for editor tests
  ([00759bf](https://bitbucket.org/atlassian/atlaskit/commits/00759bf))
- fix; update test/story data to all source from latest prod url. Stop using dev.
  ([2d223f8](https://bitbucket.org/atlassian/atlaskit/commits/2d223f8))

## 22.3.0 (2017-07-26)

- feature; added test for localStorage use in EmojiResource
  ([b17b64a](https://bitbucket.org/atlassian/atlaskit/commits/b17b64a))

## 22.2.0 (2017-07-25)

- feature; emojiResource uses localStorage to remember tone selection
  ([5547296](https://bitbucket.org/atlassian/atlaskit/commits/5547296))
- feature; export test/story data for direct import. Not in bundle.
  ([bafc231](https://bitbucket.org/atlassian/atlaskit/commits/bafc231))

## 22.1.0 (2017-07-24)

- feature; switch to util-service-support for service interaction
  ([2ee3928](https://bitbucket.org/atlassian/atlaskit/commits/2ee3928))

## 22.0.1 (2017-07-21)

- fix; use class transform in loose mode in babel to improve load performance in apps
  ([fde719a](https://bitbucket.org/atlassian/atlaskit/commits/fde719a))
- fix; addes in a wrapper for emoji so that it can be parsed by PM editor
  ([39e8389](https://bitbucket.org/atlassian/atlaskit/commits/39e8389))

## 21.0.0 (2017-07-20)

- feature; fixed CSS of emoji picker
  ([d98acb3](https://bitbucket.org/atlassian/atlaskit/commits/d98acb3))

## 19.0.0 (2017-07-19)

- fix; don't return non-searchable emoji in searches (and 'getAll') calls
  ([4e95196](https://bitbucket.org/atlassian/atlaskit/commits/4e95196))
- fix; emojiDescription in a few test files were missing the searchable field.
  ([08f31e2](https://bitbucket.org/atlassian/atlaskit/commits/08f31e2))
- fix; fix flexbox issue when upload panel displayed in FF/IE/Edge.
  ([aaff6f0](https://bitbucket.org/atlassian/atlaskit/commits/aaff6f0))
- fix; Tests and minor fixes for media caching/loading.
  ([7ea11c1](https://bitbucket.org/atlassian/atlaskit/commits/7ea11c1))
- feature; emojis with skin variations in the picker
  ([90af318](https://bitbucket.org/atlassian/atlaskit/commits/90af318))
- feature; skin tone selection made in the picker is stored in the EmojiResource
  ([fcdcee8](https://bitbucket.org/atlassian/atlaskit/commits/fcdcee8))
- feature; skin tone selection stored in EmojiResource propagated to typeahead
  ([b17570c](https://bitbucket.org/atlassian/atlaskit/commits/b17570c))
- feature; Performance improvements
  ([9f5215c](https://bitbucket.org/atlassian/atlaskit/commits/9f5215c))
- breaking; The EmojiDescription and EmojiServiceDescription interfaces have an additional mandatory
  property.
- ISSUES CLOSED: FS-1171
- breaking; EmojiProvider requires getter/setter for remembering tone selection
- ISSUES CLOSED: FS-1127
- breaking; - Most EmojiProvider methods now return T | Promise<T> instead of Promise<T>

* This should still be compatible for implementors of an EmojiProvider, but they can improve
  rendering speeds in some cases if they return a T instead of a Promise<T>, but old returns will
  continue to work.

- ISSUES CLOSED: FS-1057

## 18.4.2 (2017-07-10)

- fix; added missing URLSearchParams in emoji
  ([b028827](https://bitbucket.org/atlassian/atlaskit/commits/b028827))

## 18.4.1 (2017-07-10)

- fix; size emoji to 20px by default.
  ([776fc42](https://bitbucket.org/atlassian/atlaskit/commits/776fc42))

## 18.4.0 (2017-07-05)

- feature; exact matches on emoji shortName will cause it to be selected
  ([8dbc1cb](https://bitbucket.org/atlassian/atlaskit/commits/8dbc1cb))

## 18.3.0 (2017-07-04)

- fix; emojiRepository returns emojis starting with numbers
  ([d98b5d8](https://bitbucket.org/atlassian/atlaskit/commits/d98b5d8))
- feature; improve rendering performance of emoji picker with virtual list.
  ([212e076](https://bitbucket.org/atlassian/atlaskit/commits/212e076))

## 18.1.0 (2017-06-26)

- fix; accept webp if in a supported browser.
  ([87c612b](https://bitbucket.org/atlassian/atlaskit/commits/87c612b))
- feature; allow enabling of upload support via EmojiResourceConfig
  ([234cdc6](https://bitbucket.org/atlassian/atlaskit/commits/234cdc6))
- feature; removed inbuilt tooltip for ADG3 compliant version
  ([2089361](https://bitbucket.org/atlassian/atlaskit/commits/2089361))

## 18.0.6 (2017-06-22)

- fix; don't index minus in emoji name.
  ([55398db](https://bitbucket.org/atlassian/atlaskit/commits/55398db))

## 18.0.5 (2017-06-21)

- fix; make sure we don't try to get the AsciiMap from EmojiRepository until all emoji have
  ([0b047b2](https://bitbucket.org/atlassian/atlaskit/commits/0b047b2))

## 18.0.3 (2017-06-20)

- fix; fix default type ahead search to allow queries starting with a colon
  ([ed5dc16](https://bitbucket.org/atlassian/atlaskit/commits/ed5dc16))

## 18.0.2 (2017-06-20)

- fix; changed double quotes to single quotes
  ([266fe04](https://bitbucket.org/atlassian/atlaskit/commits/266fe04))
- fix; fixed linting errors in Emojis
  ([9aed8a9](https://bitbucket.org/atlassian/atlaskit/commits/9aed8a9))

## 18.0.1 (2017-06-15)

- fix; fix correct usage of react lifecycle and controlled input component.
  ([3ccd3ec](https://bitbucket.org/atlassian/atlaskit/commits/3ccd3ec))

## 17.0.0 (2017-06-15)

- fix; ensure there are no emoji duplicates when matching by ascii representation
  ([7d847b4](https://bitbucket.org/atlassian/atlaskit/commits/7d847b4))
- fix; emojiPicker stories use Layer component to anchor to input field
  ([0819541](https://bitbucket.org/atlassian/atlaskit/commits/0819541))
- feature; add ascii->emoji map to EmojiResource and EmojiRepository
  ([e9dbd69](https://bitbucket.org/atlassian/atlaskit/commits/e9dbd69))
- feature; add support for mapping new optional ascii field in EmojiDescription
  ([b3846a4](https://bitbucket.org/atlassian/atlaskit/commits/b3846a4))
- feature; fS-976 removed interal Popup from EmojiPicker and integrated with layer
  ([f081739](https://bitbucket.org/atlassian/atlaskit/commits/f081739))
- feature; introduce the new method findById(String) to EmojiProvider
  ([99c7549](https://bitbucket.org/atlassian/atlaskit/commits/99c7549))
- feature; properly handle emoji selection in typeahead when dealing with ascii match
  ([5a79e60](https://bitbucket.org/atlassian/atlaskit/commits/5a79e60))
- breaking; target, position, zIndex, offsetX and offsetY removed as props from EmojiPicker
- ISSUES CLOSED: FS-976
- breaking; Added required getAsciiMap() method to EmojiProvider. Consumers will need to implement
  it in their concrete classes.
- breaking; The introduction of findById(String) to EmojiProvider is a breaking change.
- ISSUES CLOSED: FS-935

## 16.1.0 (2017-06-06)

- fix; fix flexbox issue in IE11
  ([383e10f](https://bitbucket.org/atlassian/atlaskit/commits/383e10f))
- fix; minor fixes, and tests for loading site emoji if not found.
  ([ad17ab6](https://bitbucket.org/atlassian/atlaskit/commits/ad17ab6))
- fix; tidy up conditional check, variable name
  ([39ad1f2](https://bitbucket.org/atlassian/atlaskit/commits/39ad1f2))
- fix; workaround react bug with EmojiUploadPicker in IE11
  ([a161053](https://bitbucket.org/atlassian/atlaskit/commits/a161053))
- feature; look for an emoji on the server if unable to find it locally by id.
  ([5d9367f](https://bitbucket.org/atlassian/atlaskit/commits/5d9367f))

## 16.0.0 (2017-06-01)

- fix; add polyfills for all storybooks, use es6-promise, URLSearchParams, Fetch API and Elemen
  ([db2f5cf](https://bitbucket.org/atlassian/atlaskit/commits/db2f5cf))
- fix; move all polyfills into devDeps
  ([d275563](https://bitbucket.org/atlassian/atlaskit/commits/d275563))
- fix; remove polyfills from mention and emoji packages, use styled-components instead of t
  ([f47a58e](https://bitbucket.org/atlassian/atlaskit/commits/f47a58e))
- fix; rollback style changes for emoji component
  ([cd2bebd](https://bitbucket.org/atlassian/atlaskit/commits/cd2bebd))
- feature; upload emoji to media api support
  ([c230ac8](https://bitbucket.org/atlassian/atlaskit/commits/c230ac8))
- breaking; ED-1701, ED-1702, ED-1704
- ISSUES CLOSED: ED-1701, ED-1702, ED-1704

## 15.0.0 (2017-05-22)

- feature; emojiPlaceholder prop rename title -> shortName to avoid confusion.
  ([974f48d](https://bitbucket.org/atlassian/atlaskit/commits/974f48d))
- feature; support media api based emoji
  ([b102cee](https://bitbucket.org/atlassian/atlaskit/commits/b102cee))
- breaking; EmojiPlaceholder prop change is breaking. title -> shortName
- ISSUES CLOSED: FS-782

## 14.2.0 (2017-05-17)

- feature; trigger release of emoji component
  ([08e4e62](https://bitbucket.org/atlassian/atlaskit/commits/08e4e62))

## 14.1.0 (2017-05-10)

- fix; fixed emoji icon position
  ([5987e98](https://bitbucket.org/atlassian/atlaskit/commits/5987e98))
- feature; bumped typestyle in emoji
  ([2708133](https://bitbucket.org/atlassian/atlaskit/commits/2708133))

## 14.0.3 (2017-05-09)

- fix; emoji can handle empty parameter list
  ([b1ca73c](https://bitbucket.org/atlassian/atlaskit/commits/b1ca73c))
- feature; bump icon in emoji and field-base
  ([5f0a127](https://bitbucket.org/atlassian/atlaskit/commits/5f0a127))

## 14.0.2 (2017-05-09)

- fix; added dependencies to package.json to import URL library
  ([5895ba1](https://bitbucket.org/atlassian/atlaskit/commits/5895ba1))
- fix; fixed debounce function timeout clearing
  ([65d2d23](https://bitbucket.org/atlassian/atlaskit/commits/65d2d23))
- fix; query params can be included in the base url for the emoji service
  ([2de1256](https://bitbucket.org/atlassian/atlaskit/commits/2de1256))

## 14.0.1 (2017-05-08)

- fix; moved resize event handling to popper
  ([a876317](https://bitbucket.org/atlassian/atlaskit/commits/a876317))

## 13.4.5 (2017-05-08)

- fix; allows absolute position to be passed to props of EmojiPicker
  ([e31615d](https://bitbucket.org/atlassian/atlaskit/commits/e31615d))
- fix; fix emoji picker search styling
  ([59bec8b](https://bitbucket.org/atlassian/atlaskit/commits/59bec8b))
- fix; fix missing border radius on image based emoji
  ([a0bc069](https://bitbucket.org/atlassian/atlaskit/commits/a0bc069))
- fix; fix picker button sizing due to padding removal on Emoji
  ([a0930d4](https://bitbucket.org/atlassian/atlaskit/commits/a0930d4))
- fix; handle non-square emoji ([930aabc](https://bitbucket.org/atlassian/atlaskit/commits/930aabc))
- fix; only show pointer cursor in typeahead / picker emoji.
  ([957be05](https://bitbucket.org/atlassian/atlaskit/commits/957be05))
- fix; order field given larger weight when sorting emojis
  ([90818d8](https://bitbucket.org/atlassian/atlaskit/commits/90818d8))
- fix; selecting an emoji primarily matches on id then fallbacks to shortName if not found
  ([e8914b9](https://bitbucket.org/atlassian/atlaskit/commits/e8914b9))
- fix; simplify emoji so can be used as is in rendering
  ([0ebf05e](https://bitbucket.org/atlassian/atlaskit/commits/0ebf05e))
- fix; fix external story not initialising component correctly from config.
  ([e458ab1](https://bitbucket.org/atlassian/atlaskit/commits/e458ab1))
- breaking; Emoji markup and default padding/margins has changed. Anyone relying on this will likely
  have visual breakages (i.e. the editor/renderer/reactions). Do visual review after upgrading.
- ISSUES CLOSED: FS-904

## 13.4.3 (2017-04-27)

- fix; update legal copy to be more clear. Not all modules include ADG license.
  ([f3a945e](https://bitbucket.org/atlassian/atlaskit/commits/f3a945e))

## 13.4.2 (2017-04-26)

- fix; fS-923 In the picker search, the cursor jumps to the end of the editor when typing
  ([cc7986d](https://bitbucket.org/atlassian/atlaskit/commits/cc7986d))
- fix; update legal copy and fix broken links for component README on npm. New contribution and
  ([0b3e454](https://bitbucket.org/atlassian/atlaskit/commits/0b3e454))

## 13.4.0 (2017-04-19)

- fix; don't setState on promise return if component unmounted
  ([41facf8](https://bitbucket.org/atlassian/atlaskit/commits/41facf8))

## 13.3.0 (2017-04-18)

- feature; added ref field to access EmojiPicker component through the editor
  ([6f09435](https://bitbucket.org/atlassian/atlaskit/commits/6f09435))
- feature; optimise EmojiPicker rendering to improve responsiveness when all Emoji visible.
  ([9302aca](https://bitbucket.org/atlassian/atlaskit/commits/9302aca))

## 13.2.2 (2017-04-13)

- fix; fixed rendering of names in emoji typeahead when scrollbar is present
  ([49da9f8](https://bitbucket.org/atlassian/atlaskit/commits/49da9f8))

## 13.2.1 (2017-04-11)

- fix; cross browser fixes for Emoji
  ([b464f1e](https://bitbucket.org/atlassian/atlaskit/commits/b464f1e))
- fix; fix cropping of short name in IE/Edge
  ([add87b1](https://bitbucket.org/atlassian/atlaskit/commits/add87b1))
- fix; fix flexbox layout for compatibility with IE11.
  ([e111027](https://bitbucket.org/atlassian/atlaskit/commits/e111027))
- fix; fS-331 emoji picker search preserves order of resulting emojis within categories
  ([d92d07e](https://bitbucket.org/atlassian/atlaskit/commits/d92d07e))
- fix; fS-790 searching for emojis returns results grouped by initial category order
  ([7644e0a](https://bitbucket.org/atlassian/atlaskit/commits/7644e0a))
- fix; rearranged category order in selector to match standard coming in from service
  ([6b3f2eb](https://bitbucket.org/atlassian/atlaskit/commits/6b3f2eb))
- fix; remove extra padding on buttons in firefox. Adjust width of search to match design a
  ([2e522e7](https://bitbucket.org/atlassian/atlaskit/commits/2e522e7))

## 13.2.0 (2017-04-11)

- fix; disable clear on input in IE, as it doesn't fire an onChange event.
  ([7232430](https://bitbucket.org/atlassian/atlaskit/commits/7232430))
- fix; fix active category syncing on scroll in the Emoji Pickers.
  ([8278cc7](https://bitbucket.org/atlassian/atlaskit/commits/8278cc7))
- fix; polyfill Element.closest. Fix category selector disabled behaviour/hover behaviour.
  ([420b90f](https://bitbucket.org/atlassian/atlaskit/commits/420b90f))
- feature; remove categories from search results. Disable category selector.
  ([70ac388](https://bitbucket.org/atlassian/atlaskit/commits/70ac388))

## 13.1.1 (2017-04-11)

- fix; emoji should be wrapped in span instead of div
  ([87076d7](https://bitbucket.org/atlassian/atlaskit/commits/87076d7))
- fix; fix inconsistent naming for usage of EmojiRepository
  ([df7200a](https://bitbucket.org/atlassian/atlaskit/commits/df7200a))
- feature; performance improvements to EmojiPicker
  ([3b1f537](https://bitbucket.org/atlassian/atlaskit/commits/3b1f537))

## 13.1.0 (2017-04-04)

- feature; add count() method to EmojiTypeAhead for number of matching emoji displayed.
  ([f06ac39](https://bitbucket.org/atlassian/atlaskit/commits/f06ac39))

## 12.0.0 (2017-03-31)

- fix; update test data to match service. Fix missing mapping for fallback.
  ([99931b2](https://bitbucket.org/atlassian/atlaskit/commits/99931b2))
- feature; change what identifies an Emoji.
  ([8e4c476](https://bitbucket.org/atlassian/atlaskit/commits/8e4c476))
- feature; upgrade to new service schema, and new render rules.
  ([e61e059](https://bitbucket.org/atlassian/atlaskit/commits/e61e059))
- breaking; The service schema have changed, component changing to match as well as refine rendering
  to match spec.
- ISSUES CLOSED: FS-833
- breaking; EmojiId now must contain a shortcut in all cases. id is optional, but preferred. This
  maximises
- compatibility with different storage formats (such as markdown).
- ISSUES CLOSED: FS-833

## 11.2.3 (2017-03-24)

- fix; added the types property to package.json for emoji
  ([630d3b2](https://bitbucket.org/atlassian/atlaskit/commits/630d3b2))

## 11.2.1 (2017-03-21)

- fix; maintainers for all the packages were added
  ([261d00a](https://bitbucket.org/atlassian/atlaskit/commits/261d00a))

## 11.2.0 (2017-03-21)

- feature; allow rendering an emoji using only a shortcut.
  ([fcc400e](https://bitbucket.org/atlassian/atlaskit/commits/fcc400e))
- feature; export EmojiPlaceholder for consumers wishing to use ResourcedEmoji and ResourcedEm
  ([48c755e](https://bitbucket.org/atlassian/atlaskit/commits/48c755e))
- feature; separate shortcut based ResourceEmoji from EmojiId based implementation
  ([1972e5d](https://bitbucket.org/atlassian/atlaskit/commits/1972e5d))

## 11.1.1 (2017-03-17)

- fix; upgrade TypeScript to 2.2.1
  ([2aa28fc](https://bitbucket.org/atlassian/atlaskit/commits/2aa28fc))

## 11.1.0 (2017-03-09)

- feature; export addition interfaces/classes for Emoji
  ([b9f32a1](https://bitbucket.org/atlassian/atlaskit/commits/b9f32a1))

## 10.0.0 (2017-03-07)

- fix; make sure an id change in ResourcedEmoji is properly refresh.
  ([c72c651](https://bitbucket.org/atlassian/atlaskit/commits/c72c651))
- fix; rename ResourcedEmoji prop from id to emojiId for clarity.
  ([b519e0a](https://bitbucket.org/atlassian/atlaskit/commits/b519e0a))
- fix; require at least one provider to EmojiResource.
  ([f6feada](https://bitbucket.org/atlassian/atlaskit/commits/f6feada))
- feature; Support asynchronous emoji resource loading, searching, lookups, and rendering.
  ([298b5ac](https://bitbucket.org/atlassian/atlaskit/commits/298b5ac))
- breaking; Changes resource API to reflect async nature. More similar to Mention resources, and
  first steps to a common base.
- breaking; EmojiPicker is now using EmojiResource instead of EmojiService to support asynchronous
  loading and rendering.
- breaking; EmojiTypeAhead is now using EmojiResource instead of EmojiService to support
  asynchronous loading and rendering.
- ISSUES CLOSED: FS-780

## 9.0.2 (2017-02-27)

- empty commit to make components release themselves
  ([5511fbe](https://bitbucket.org/atlassian/atlaskit/commits/5511fbe))

## 9.0.1 (2017-02-22)

- fix; Import only 1 icon instead of whole icon package
  ([c5fd67b](https://bitbucket.org/atlassian/atlaskit/commits/c5fd67b))

## 2.0.0 (2017-02-22)

- Fix typescript build issue ([5209dee](https://bitbucket.org/atlassian/atlaskit/commits/5209dee))
- Typescript configuration changes to match latest core configuration.
  ([aa13d3f](https://bitbucket.org/atlassian/atlaskit/commits/aa13d3f))
- Migrating to typescript. Introduce breaking API changes.
  ([739cbde](https://bitbucket.org/atlassian/atlaskit/commits/739cbde))
- onSelection signature changed for both EmojiTypeAhead and EmojiPicker
- Type and prop changes across most components.
- EmojiResource response structure has changed to allow returning of media api token,
- event signatures from the type ahead component has changed.
- Bump emoji version to prevent local linking by reactions
- ISSUE CLOSED: FS-318

## 1.0.1 (2017-02-20)

- Force release of [@atlaskit](https://github.com/atlaskit)/emoji
  ([0a322a7](https://bitbucket.org/atlassian/atlaskit/commits/0a322a7))
