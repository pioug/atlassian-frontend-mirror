// ponytail: copy of editor-plugin-floating-toolbar/src/ui/ConfirmationModal.tsx (with CheckboxModal and
// SimpleModal). Keep the two in sync until the floating toolbar plugin is deleted, then delete that copy.
import React from 'react';

import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { injectIntl } from 'react-intl';

import type { ConfirmationDialogProps } from '@atlaskit/editor-common/types/floating-toolbar';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';

import { CheckboxModal } from './CheckboxModal';
import { SimpleModal } from './SimpleModal';

type Props = ConfirmationDialogProps &
	WrappedComponentProps & { returnFocusRef?: React.RefObject<HTMLElement> };

const ConfirmationModalImpl = (props: Props) => {
	const { options } = props;

	const renderModel = (isReferentialityDialog: boolean = false) =>
		// Ignored via go/ees005
		// eslint-disable-next-line react/jsx-props-no-spreading
		// Ignored via go/ees005
		// eslint-disable-next-line react/jsx-props-no-spreading
		isReferentialityDialog ? <CheckboxModal {...props} /> : <SimpleModal {...props} />;

	return options ? (
		<ModalTransition>{renderModel(options?.isReferentialityDialog)}</ModalTransition>
	) : null;
};

// eslint-disable-next-line @typescript-eslint/no-restricted-types
export const ConfirmationModal: React.FC<WithIntlProps<Props>> & {
	WrappedComponent: React.ComponentType<Props>;
} = injectIntl(ConfirmationModalImpl);
