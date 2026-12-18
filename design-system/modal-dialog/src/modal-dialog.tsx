import React, { forwardRef } from 'react';

import InternalModalWrapper from './internal/components/modal-wrapper';
import { type ModalDialogProps } from './types';

export type { ModalDialogProps };

/**
 * __Modal wrapper__
 *
 * A modal wrapper displays content that requires user interaction, in a layer above the page.
 * This component is primary container for other modal components.
 *
 * - [Examples](https://atlassian.design/components/modal-dialog/examples)
 * - [Code](https://atlassian.design/components/modal-dialog/code)
 * - [Usage](https://atlassian.design/components/modal-dialog/usage)
 */
const ModalWrapper: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<ModalDialogProps> & React.RefAttributes<HTMLElement>
> = forwardRef((props: ModalDialogProps, ref: React.Ref<HTMLElement>) => {
	return <InternalModalWrapper {...props} isFullScreen={false} ref={ref} />;
});

ModalWrapper.displayName = 'ModalWrapper';

export default ModalWrapper;
