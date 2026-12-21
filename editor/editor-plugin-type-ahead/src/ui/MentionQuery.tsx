/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ReactElement, ReactNode } from 'react';

import { css } from '@compiled/react';
import { defineMessages, useIntl } from 'react-intl';

import { cssMap, jsx } from '@atlaskit/css';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import PrimitiveMention from '@atlaskit/mention/primitive-mention';
import { MentionType, type MentionDescription } from '@atlaskit/mention/types';
import { token } from '@atlaskit/tokens';

import { isItemDisabled } from '../pm-plugins/item-is-disabled';
import type { TypeAheadPlugin } from '../typeAheadPluginType';

// The pill follows the surrounding font size, including headings. Natural line metrics keep its
// padding and height consistent with an inline mention. @atlaskit/css does not allow lineHeight.
const textStyles = css({
	display: 'flex',
	alignItems: 'baseline',
	color: token('color.text.accent.blue'),
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography -- Preserve the inherited font size and natural inline mention metrics rather than fixing a body/heading font.
	lineHeight: 'normal',
});

const styles = cssMap({
	// A zero minimum track constrains the complete pill, including its padding, without overriding it.
	pill: {
		display: 'inline-grid',
		gridTemplateColumns: 'minmax(0, 1fr)',
		maxWidth: '100%',
		verticalAlign: 'baseline',
	},
	query: {
		display: 'inline-grid',
		minWidth: 0,
		alignItems: 'baseline',
		maxWidth: '100%',
		marginInlineStart: token('space.025'),
		verticalAlign: 'baseline',
	},
	layer: {
		gridColumn: '1',
		gridRow: '1',
		justifySelf: 'start',
		minWidth: 0,
		overflowWrap: 'anywhere',
	},
	placeholder: {
		gridColumn: '1',
		gridRow: '1',
		minWidth: 0,
		color: token('color.text.subtle'),
		pointerEvents: 'none',
		userSelect: 'none',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
		'&::before': {
			content: 'attr(data-placeholder)',
		},
	},
});

const messages = defineMessages({
	search: {
		id: 'editor-plugin-type-ahead.MentionQuery.search',
		defaultMessage: 'Search',
		description:
			'Inline placeholder after @ when the mention search query is empty. Replaced visually by the active mention result name during navigation.',
	},
});

export type MentionQueryOptions = {
	api: ExtractInjectionAPI<TypeAheadPlugin> | undefined;
};

type MentionQueryProps = MentionQueryOptions & {
	children: ReactNode;
	isEmpty: boolean;
	prefix: string;
};

export const MentionQuery = ({
	api,
	children,
	isEmpty,
	prefix,
}: MentionQueryProps): ReactElement => {
	const intl = useIntl();
	const { selectedItem, connectivityMode } = useSharedPluginStateWithSelector(
		api,
		['typeAhead', 'connectivity'],
		(states) => {
			const typeAheadState = states.typeAheadState;
			return {
				selectedItem: typeAheadState?.items[typeAheadState.selectedIndex],
				connectivityMode: states.connectivityState?.mode,
			};
		},
	);
	const mention = selectedItem?.mention as MentionDescription | undefined;
	const isDisabled = isItemDisabled(selectedItem, connectivityMode);
	const previewName = !isDisabled && mention && !mention.isPlaceholder ? mention.name?.trim() : '';
	const placeholder = previewName || intl.formatMessage(messages.search);

	return (
		<span css={styles.pill}>
			<PrimitiveMention
				mentionType={MentionType.DEFAULT}
				isInteractive={false}
				data-testid="mention-query-pill"
			>
				<span css={textStyles}>
					{prefix}
					<span css={styles.query}>
						<span css={styles.layer}>{children}</span>
						{isEmpty && (
							<span
								css={styles.placeholder}
								aria-hidden="true"
								contentEditable={false}
								data-placeholder={placeholder}
								data-testid="mention-query-placeholder"
							/>
						)}
					</span>
				</span>
			</PrimitiveMention>
		</span>
	);
};
