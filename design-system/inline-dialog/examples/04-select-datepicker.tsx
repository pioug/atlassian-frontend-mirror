/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Component } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import DatePicker from '@atlaskit/datetime-picker/date-picker';
import InlineDialog from '@atlaskit/inline-dialog/inline-dialog';
import Select from '@atlaskit/select/default';

const styles = cssMap({
	root: {
		display: 'flex',
		alignItems: 'center',
		height: '100%',
		justifyContent: 'center',
		flexDirection: 'column',
	},
	content: {
		width: '300px',
	},
});

interface State {
	isDialogOpen: boolean;
}

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class InlineDialogDatepickerExample extends Component<{}, State> {
	state = {
		isDialogOpen: true,
	};

	openDialog = (): void => {
		this.setState({ isDialogOpen: true });
	};

	dialogClosed = (): void => {
		this.setState((prevState) => ({ isDialogOpen: !prevState.isDialogOpen }));
	};

	render(): React.JSX.Element {
		const options = [
			{
				label: 'value 1',
				value: 1,
			},
			{
				label: 'value 2',
				value: 2,
			},
		];

		const content = (
			<div css={styles.content}>
				<div>
					<label htmlFor="select">Select</label>
					<Select inputId="select" options={options} classNamePrefix="react-select" />
				</div>
				<div>
					<label htmlFor="datepicker">Date picker</label>
					<DatePicker shouldShowCalendarButton id="datepicker" testId="date-picker" />
				</div>
			</div>
		);

		return (
			<div css={styles.root}>
				<div>
					<InlineDialog
						content={content}
						isOpen={this.state.isDialogOpen}
						onClose={this.dialogClosed}
						testId="inline-dialog"
					>
						<Button onClick={this.openDialog} isDisabled={this.state.isDialogOpen}>
							Open Dialog
						</Button>
					</InlineDialog>
				</div>
			</div>
		);
	}
}
