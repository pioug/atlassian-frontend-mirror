# Media Card

Renders media files with previews, metadata and actions.

File cards use supplied `ssrItemDetails` while media metadata is loading, and to fill missing
filenames, MIME types and creation dates afterwards. A media-service filename takes precedence
over the fallback fetcher, followed by the supplied attachment filename.

This is the former `dfo_attachments_late_render_fix` TRUE behavior for every caller. Without
supplied details, empty MIME strings and zero dates normalize to undefined. Unresolved metadata
contains `name`, `mimeType` and `createdAt` keys even when their values are undefined.
