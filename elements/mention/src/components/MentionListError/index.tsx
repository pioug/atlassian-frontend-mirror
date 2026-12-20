import React from 'react';

import Heading from '@atlaskit/heading/heading';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Stack } from '@atlaskit/primitives/stack';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Text } from '@atlaskit/primitives/text';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';

import type { HttpError } from '../../api/HttpError';
import {
	DefaultAdvisedAction,
	DefaultHeadline,
	DifferentText,
	type Formatter,
	LoginAgain,
} from '../../util/i18n';
import { GenericErrorIllustration } from './GenericErrorIllustration';
export interface Props {
	error?: Error;
}

const advisedActionMessages: {
	[key: string]: Formatter;
} = {
	'401': LoginAgain,
	'403': DifferentText,
	default: DefaultAdvisedAction,
};

export default class MentionListError extends React.PureComponent<Props, {}> {
	/**
	 * Translate the supplied Error into a message suitable for display in the MentionList.
	 *
	 * @param error the error to be displayed
	 */
	private static getAdvisedActionMessage(error: Error | undefined): Formatter {
		if (error && error.hasOwnProperty('statusCode')) {
			const httpError = error as HttpError;
			// @ts-expect-error - TS2322 - Type 'Formatter | undefined' is not assignable to type 'Formatter'.
			return (
				advisedActionMessages[httpError.statusCode.toString()] || advisedActionMessages.default
			);
		}
		// @ts-expect-error - TS2322 - Type 'Formatter | undefined' is not assignable to type 'Formatter'.
		return advisedActionMessages.default;
	}

	render(): React.JSX.Element {
		const { error } = this.props;
		const ErrorMessage = MentionListError.getAdvisedActionMessage(error);
		return (
			<Stack
				space="space.400"
				alignBlock="center"
				alignInline="center"
				xcss={mentionListErrorStyles}
			>
				<GenericErrorIllustration />
				<Stack space="space.100">
					<Heading size="xsmall" as="div">
						<DefaultHeadline />
					</Heading>
					<Text as="p" color="color.text.subtle">
						<ErrorMessage />
					</Text>
				</Stack>
			</Stack>
		);
	}
}

const mentionListErrorStyles = xcss({
	paddingBlock: 'space.500',
	textAlign: 'center',
});
