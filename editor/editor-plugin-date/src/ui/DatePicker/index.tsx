/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { injectIntl } from 'react-intl';

import Calendar from '@atlaskit/calendar/calendar';
import type { WeekDay } from '@atlaskit/calendar/types';
import { css, jsx } from '@atlaskit/css';
import type { DispatchAnalyticsEvent } from '@atlaskit/editor-common/analytics/types/dispatch-analytics-event';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { messages } from '@atlaskit/editor-common/messages/date';
import Popup from '@atlaskit/editor-common/Popup';
import TopLayerPopupWithLightDismiss, {
	type PopupCloseHandler,
} from '@atlaskit/editor-common/TopLayerPopupWithLightDismiss';
import { PlainOutsideClickTargetRefContext } from '@atlaskit/editor-common/ui';
import { timestampToIsoFormat, timestampToUTCDate } from '@atlaskit/editor-common/utils/date';
import withOuterListeners from '@atlaskit/editor-common/with-outer-listeners';
import { akEditorFloatingDialogZIndex } from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import type { DateType } from '../../types';
import DatePickerInput from './date-picker-input';
import { getDFLocale } from './utils/getDFLocale';

const PopupWithListeners = componentWithFG(
	'platform-dst-top-layer',
	TopLayerPopupWithLightDismiss,
	withOuterListeners(Popup),
);

const popupContentWrapper = css({
	paddingTop: token('space.025'),
	paddingBottom: token('space.025'),
	paddingLeft: token('space.025'),
	paddingRight: token('space.025'),
	borderRadius: token('radius.small', '3px'),
	boxShadow: token('elevation.shadow.overlay'),
	backgroundColor: token('elevation.surface.overlay'),
});

export interface Props {
	/** Whether to automatically focus the input */
	autoFocus?: boolean;
	boundariesElement?: HTMLElement;
	closeDatePicker: () => void;
	closeDatePickerWithAnalytics: ({
		date,
		preserveSelection,
	}: {
		date?: DateType;
		preserveSelection?: boolean;
	}) => void;
	dispatchAnalyticsEvent?: DispatchAnalyticsEvent;
	element: HTMLElement | null;
	/** Whether the date is newly created, selcting and focusing the input */
	isNew: boolean;
	mountTo?: HTMLElement;
	onDelete: () => void;
	onSelect: (
		date: DateType | null,
		commitMethod: INPUT_METHOD.PICKER | INPUT_METHOD.KEYBOARD,
	) => void;
	onTextChanged: (date: DateType) => void;
	scrollableElement?: HTMLElement;
	weekStartDay?: WeekDay;
}

export interface State {
	date: DateType;
	latestValidDate: DateType;
	selected: Array<string>;
	setInputSelectionPos?: number;
}

type CalendarOnChange = {
	day: number;
	month: number;
	year: number;
};

// eslint-disable-next-line @repo/internal/react/no-class-components
class DatePicker extends React.Component<Props & WrappedComponentProps, State> {
	constructor(props: Props & WrappedComponentProps) {
		super(props);

		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		const timestamp = props.element!.getAttribute('timestamp');
		if (timestamp) {
			// Warning: The 'Date' return type of timestampToUTCDate() is not a JS date, it's more similar
			// to the DateType type
			const { day, month, year } = timestampToUTCDate(timestamp);
			const date: DateType = {
				day,
				month,
				year,
			};
			this.state = {
				selected: [timestampToIsoFormat(timestamp)],
				date,
				latestValidDate: date,
			};
		}
	}

	render() {
		const {
			element,
			onSelect,
			mountTo,
			boundariesElement,
			scrollableElement,
			intl,
			dispatchAnalyticsEvent,
			isNew,
			autoFocus,
			weekStartDay,
		} = this.props;
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		const timestamp = element!.getAttribute('timestamp');
		if (this.state === null) {
			// Without this, you can blow up the page by slowing down cpu, opening date, typing after date
			// then clicking on date lozenge and typing quickly before it opens
			return null;
		}
		const { date, selected, latestValidDate } = this.state;
		const { day, month, year } = latestValidDate;
		if (!timestamp) {
			return null;
		}

		// Calendar derives the first day of the week from `locale` when `weekStartDay` is undefined.
		const defaultWeekStartDay = fg('platform_editor_date_picker_calendar_week_start')
			? undefined
			: getDFLocale(intl.locale)?.options?.weekStartsOn;

		return (
			<PopupWithListeners
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				target={element!}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
				offset={[0, 8]}
				fitHeight={370}
				fitWidth={340}
				handleClickOutside={this.handleClickOutside}
				handleEscapeKeydown={this.closeDatePickerWithAnalytics}
				onClose={this.handleClose}
				zIndex={akEditorFloatingDialogZIndex}
				mountTo={mountTo}
				boundariesElement={boundariesElement}
				scrollableElement={scrollableElement}
				preventOverflow={true}
			>
				<VisuallyHidden aria-atomic role="alert">
					{intl.formatMessage(messages.datePickerOpenedAlert)}
				</VisuallyHidden>
				<PlainOutsideClickTargetRefContext.Consumer>
					{(setOutsideClickTargetRef) => (
						<div css={popupContentWrapper} ref={setOutsideClickTargetRef}>
							<DatePickerInput
								date={date}
								onNewDate={this.handleNewDate}
								onSubmitDate={this.handleKeyboardSubmitDate}
								onEmptySubmit={this.handleEmptySubmitDate}
								locale={intl.locale}
								dispatchAnalyticsEvent={dispatchAnalyticsEvent}
								autoFocus={autoFocus}
								autoSelectAll={isNew}
							/>
							<Calendar
								onChange={this.handleOnChange}
								// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
								onSelect={(date: DateType) => onSelect(date, INPUT_METHOD.PICKER)}
								day={day}
								month={month}
								year={year}
								selected={selected}
								ref={this.handleRef}
								weekStartDay={weekStartDay ?? defaultWeekStartDay}
								testId={'datepicker'}
								locale={intl.locale}
							/>
						</div>
					)}
				</PlainOutsideClickTargetRefContext.Consumer>
			</PopupWithListeners>
		);
	}
	private handleNewDate = (date: DateType) => {
		this.props.onTextChanged(date);
		this.setState({
			latestValidDate: date,
		});
	};

	private handleKeyboardSubmitDate = (date: DateType | null) => {
		this.props.onSelect(date, INPUT_METHOD.KEYBOARD);
	};

	private handleEmptySubmitDate = () => {
		this.props.onDelete();
	};

	private handleOnChange = ({ day, month, year }: CalendarOnChange) => {
		const date: DateType = {
			day,
			month,
			year,
		};
		this.setState({ latestValidDate: date });
	};

	private handleClose: PopupCloseHandler = ({ reason }) => {
		if (reason === 'light-dismiss') {
			this.handleClickOutside();
		} else {
			this.closeDatePickerWithAnalytics();
		}
	};

	private handleClickOutside = () => {
		if (isExperimentEnabled('platform_editor_date_preserve_selection')) {
			this.props.closeDatePickerWithAnalytics({
				date: this.state.latestValidDate,
				preserveSelection: true,
			});
		} else {
			this.closeDatePickerWithAnalytics();
		}
	};

	private closeDatePickerWithAnalytics = () => {
		this.props.closeDatePickerWithAnalytics({
			date: this.state.latestValidDate,
		});
	};

	private handleRef = (ref?: HTMLElement | null) => {
		const elm = ref;
		if (elm) {
			elm.focus();
		}
	};
}

// eslint-disable-next-line @typescript-eslint/no-restricted-types
const _default_1: React.FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: React.ComponentType<Props & WrappedComponentProps>;
} = injectIntl(DatePicker);
export default _default_1;
