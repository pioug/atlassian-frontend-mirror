// @ts-ignore
import { ruleTester as tester } from '@atlassian/eslint-utils';

import rule, {
	addCalendarButtonProp,
	addCalendarButtonProperty,
	setCalendarButtonPropertyToTrue,
	setCalendarButtonPropToTrue,
} from '../index';

tester.run('use-datetime-picker-calendar-button', rule, {
	valid: [
		{
			name: 'ignores TimePicker',
			code: `
		  import { TimePicker } from '@atlaskit/datetime-picker';
		  <TimePicker />
		`,
		},
		{
			name: 'allows named DatePicker with shouldShowCalendarButton',
			code: `
		  import { DatePicker } from '@atlaskit/datetime-picker';
		  <DatePicker shouldShowCalendarButton />
		`,
		},
		{
			name: 'allows default DatePicker with shouldShowCalendarButton',
			code: `
		  import DatePicker from '@atlaskit/datetime-picker/date-picker';
		  <DatePicker shouldShowCalendarButton />
		`,
		},
		{
			name: 'allows DatePicker with variable shouldShowCalendarButton',
			code: `
		  import { DatePicker } from '@atlaskit/datetime-picker';
			import variableName from './foo';

		  <DatePicker shouldShowCalendarButton={variableName} />
		`,
		},
		{
			name: 'allows named DateTimePicker with shouldShowCalendarButton true in datePickerProps',
			code: `
			import { DateTimePicker } from '@atlaskit/datetime-picker';
			<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
		`,
		},
		{
			name: 'allows default DateTimePicker with shouldShowCalendarButton true in datePickerProps',
			code: `
			import DateTimePicker from '@atlaskit/datetime-picker/date-time-picker';
			<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
		`,
		},
		{
			name: 'allows DateTimePicker with variable datePickerProps',
			code: `
			import { DateTimePicker } from '@atlaskit/datetime-picker';
			import variableName from './foo';

			<DateTimePicker datePickerProps={variableName} />
		`,
		},
		{
			name: 'allows aliased DatePicker with shouldShowCalendarButton',
			code: `
			import { DatePicker as AkDatePicker } from '@atlaskit/datetime-picker';
			<AkDatePicker shouldShowCalendarButton />
		`,
		},
		{
			name: 'allows aliased DateTimePicker with shouldShowCalendarButton true in datePickerProps',
			code: `
			import { DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';
			<AkDateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
		`,
		},
		{
			name: 'allows DatePicker and DateTimePicker together with calendar button enabled',
			code: `
			import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

			<>
				<DatePicker shouldShowCalendarButton />
				<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
			</>
		`,
		},
		{
			name: 'allows aliased DatePicker and DateTimePicker together with calendar button enabled',
			code: `
			import { DatePicker as AkDatePicker, DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';

			<>
				<AkDatePicker shouldShowCalendarButton />
				<AkDateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
			</>
		`,
		},
	],
	invalid: [
		{
			name: 'reports default DatePicker missing shouldShowCalendarButton',
			code: `
import DatePicker from '@atlaskit/datetime-picker/date-picker';
<DatePicker />
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import DatePicker from '@atlaskit/datetime-picker/date-picker';
<DatePicker shouldShowCalendarButton />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports named DatePicker missing shouldShowCalendarButton',
			code: `
import { DatePicker } from '@atlaskit/datetime-picker';
<DatePicker />
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker } from '@atlaskit/datetime-picker';
<DatePicker shouldShowCalendarButton />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports DatePicker with shouldShowCalendarButton set to false',
			code: `
import { DatePicker } from '@atlaskit/datetime-picker';
<DatePicker shouldShowCalendarButton={false} />
`,
			errors: [
				{
					messageId: 'datePickerCalendarButtonShouldBeShown',
					suggestions: [
						{
							desc: setCalendarButtonPropToTrue,
							output: `
import { DatePicker } from '@atlaskit/datetime-picker';
<DatePicker shouldShowCalendarButton />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports aliased DatePicker missing shouldShowCalendarButton',
			code: `
import { DatePicker as AkDatePicker } from '@atlaskit/datetime-picker';
<AkDatePicker />
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker as AkDatePicker } from '@atlaskit/datetime-picker';
<AkDatePicker shouldShowCalendarButton />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports aliased DatePicker with shouldShowCalendarButton set to false',
			code: `
import { DatePicker as AkDatePicker } from '@atlaskit/datetime-picker';
<AkDatePicker shouldShowCalendarButton={false} />
`,
			errors: [
				{
					messageId: 'datePickerCalendarButtonShouldBeShown',
					suggestions: [
						{
							desc: setCalendarButtonPropToTrue,
							output: `
import { DatePicker as AkDatePicker } from '@atlaskit/datetime-picker';
<AkDatePicker shouldShowCalendarButton />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports default DateTimePicker missing datePickerProps',
			code: `
import DateTimePicker from '@atlaskit/datetime-picker/date-time-picker';
<DateTimePicker />
`,
			errors: [
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import DateTimePicker from '@atlaskit/datetime-picker/date-time-picker';
<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports named DateTimePicker missing datePickerProps',
			code: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker />
`,
			errors: [
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports DateTimePicker with shouldShowCalendarButton false in datePickerProps',
			code: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker datePickerProps={{ shouldShowCalendarButton: false }} />
`,
			errors: [
				{
					messageId: 'dateTimePickerCalendarButtonShouldBeShown',
					suggestions: [
						{
							desc: setCalendarButtonPropertyToTrue,
							output: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true, }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports DateTimePicker with extra datePickerProps and shouldShowCalendarButton false',
			code: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker datePickerProps={{ foo: 'bar', shouldShowCalendarButton: false }} />
`,
			errors: [
				{
					messageId: 'dateTimePickerCalendarButtonShouldBeShown',
					suggestions: [
						{
							desc: setCalendarButtonPropertyToTrue,
							output: `
import { DateTimePicker } from '@atlaskit/datetime-picker';
<DateTimePicker datePickerProps={{ foo: 'bar', shouldShowCalendarButton: true, }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports aliased DateTimePicker missing datePickerProps',
			code: `
import { DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';
<AkDateTimePicker />
`,
			errors: [
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';
<AkDateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports aliased DateTimePicker with shouldShowCalendarButton false in datePickerProps',
			code: `
import { DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';
<AkDateTimePicker datePickerProps={{ shouldShowCalendarButton: false }} />
`,
			errors: [
				{
					messageId: 'dateTimePickerCalendarButtonShouldBeShown',
					suggestions: [
						{
							desc: setCalendarButtonPropertyToTrue,
							output: `
import { DateTimePicker as AkDateTimePicker } from '@atlaskit/datetime-picker';
<AkDateTimePicker datePickerProps={{ shouldShowCalendarButton: true, }} />
`,
						},
					],
				},
			],
		},
		{
			name: 'reports DateTimePicker followed by DatePicker missing calendar button props',
			code: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DateTimePicker />
	<DatePicker />
</>
`,
			errors: [
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
	<DatePicker />
</>
`,
						},
					],
				},
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DateTimePicker />
	<DatePicker shouldShowCalendarButton />
</>
`,
						},
					],
				},
			],
		},
		{
			name: 'reports DatePicker followed by DateTimePicker missing calendar button props',
			code: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker />
	<DateTimePicker />
</>
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker shouldShowCalendarButton />
	<DateTimePicker />
</>
`,
						},
					],
				},
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DatePicker, DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker />
	<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
</>
`,
						},
					],
				},
			],
		},
		{
			name: 'reports separately imported DatePicker and DateTimePicker missing calendar button props',
			code: `
import { DatePicker } from '@atlaskit/datetime-picker';
import { DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker />
	<DateTimePicker />
</>
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker } from '@atlaskit/datetime-picker';
import { DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker shouldShowCalendarButton />
	<DateTimePicker />
</>
`,
						},
					],
				},
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DatePicker } from '@atlaskit/datetime-picker';
import { DateTimePicker } from '@atlaskit/datetime-picker';

<>
	<DatePicker />
	<DateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
</>
`,
						},
					],
				},
			],
		},
		{
			name: 'reports aliased DatePicker and DateTimePicker missing calendar button props',
			code: `
import { DatePicker as QDatePicker, DateTimePicker as QDateTimePicker } from '@atlaskit/datetime-picker';

<>
	<QDatePicker />
	<QDateTimePicker />
</>
`,
			errors: [
				{
					messageId: 'datePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProp,
							output: `
import { DatePicker as QDatePicker, DateTimePicker as QDateTimePicker } from '@atlaskit/datetime-picker';

<>
	<QDatePicker shouldShowCalendarButton />
	<QDateTimePicker />
</>
`,
						},
					],
				},
				{
					messageId: 'dateTimePickerMissingCalendarButtonProp',
					suggestions: [
						{
							desc: addCalendarButtonProperty,
							output: `
import { DatePicker as QDatePicker, DateTimePicker as QDateTimePicker } from '@atlaskit/datetime-picker';

<>
	<QDatePicker />
	<QDateTimePicker datePickerProps={{ shouldShowCalendarButton: true }} />
</>
`,
						},
					],
				},
			],
		},
	],
});
