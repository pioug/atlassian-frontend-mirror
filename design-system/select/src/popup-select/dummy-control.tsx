import React, { type JSX } from 'react';

import { components } from '@atlaskit/react-select/components';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import type { ControlProps, OptionType } from '../types';
/**
 * __Dummy control__
 * Overrides the default DummyControl component in Select.
 */
export const DummyControl = (props: ControlProps<OptionType, boolean>): JSX.Element => (
	<VisuallyHidden>
		<components.Control {...(props as any)} />
	</VisuallyHidden>
);
