# Media Viewer

## Per-image loading

Set `imageLoadMode: 'binary'` on a file identifier to load its original binary when it is an uploaded,
browser-supported image. The preloader consumes the same option, skips unused rendition requests,
and still warms the viewer chunks. Each gallery item carries its own mode. Changing the mode
discards older loads and their errors, including URL lookups that finish after the new image loads.

Omit the option or use `'rendition'` to retain existing previews, capped renditions, and hover
preloading. Uploading images and formats requiring conversion keep their existing paths.

Callers own eligibility and rollout decisions. For example, the editor integration derives this
option from saved Remix metadata behind its rollout gate, including after page reload. Media Viewer
does not inspect product-specific metadata or infer image provenance. Renderer cards resolve an
unmarked duplicate from matching file and collection metadata in the current document before opening
or preloading it. Gallery modes are also derived from the current document, so navigation reflects
metadata changes without requiring a remount.

Binary responses can still be transformed by server-side User ID watermark processing, which can
remove C2PA metadata. This loading option does not verify or create a signature.
