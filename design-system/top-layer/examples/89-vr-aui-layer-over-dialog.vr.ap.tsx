import React, { type ReactNode } from 'react';

import { AuiLayerOverDialog } from './186-testing-aui-layer-over-dialog';

/**
 * A legacy AUI dialog over a `Dialog`, with `hostAuiLayersOverModalDialog`. The fake AUI (AUI 9)
 * draws the legacy dialog and its blanket.
 */
export default function VrAuiLayerOverDialog(): ReactNode {
	return <AuiLayerOverDialog version={9} hasHosting />;
}
