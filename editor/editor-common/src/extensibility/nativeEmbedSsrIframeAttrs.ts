/**
 * DOM attributes for native-embed iframes started from server HTML
 * (`native_embeds_ssr_whiteboard_iframe`), used by the live-doc parking (`parkNativeEmbedSsrIframe`).
 * Keep in sync with `@atlaskit/native-embeds-common/ssr-iframe`, which can't be imported here
 * because it depends on this package.
 */

/** Marks an SSR-started iframe. Value: the macro ID it belongs to. */
export const SSR_IFRAME_ATTR = 'data-native-embed-ssr-iframe';
/** Marks the container that holds parked iframes. */
export const SSR_IFRAME_PARKING_ATTR = 'data-native-embed-ssr-parking';
/** Marks a slot that the editor parked an SSR iframe in (live docs). Value: the macro ID. */
export const SSR_IFRAME_PARKING_SLOT_ATTR = 'data-native-embed-ssr-parking-slot';
/** Width and height in px that the embed's ADF resolves to, set on the SSR iframe by the server. */
export const SSR_IFRAME_WIDTH_ATTR = 'data-native-embed-ssr-width';
export const SSR_IFRAME_HEIGHT_ATTR = 'data-native-embed-ssr-height';
