import React from 'react';

import { injectIntl } from 'react-intl';

import { withInsetViewer } from './insetViewerContext/withInsetViewer';
import { PlaybackSpeedControls } from './PlaybackSpeedControls-2';
import type { PlaybackSpeedControlsProps } from './PlaybackSpeedControls-2';

export default withInsetViewer(
	injectIntl(PlaybackSpeedControls),
) as React.FC<PlaybackSpeedControlsProps>;
