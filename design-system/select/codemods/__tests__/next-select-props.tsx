jest.autoMockOff();

import * as transformer from '../18.3.0-select-props';

const defineInlineTest = require('jscodeshift/dist/testUtils').defineInlineTest;

describe('Update Select props', () => {
	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Foo from '@atlaskit/select';

			const App = () => {
				return (
					<Foo
						aria-errormessage={''}
						aria-live={''}
						ariaLiveMessages={''}
						captureMenuOnScroll={true}
						delimiter={''}
						isRTL={true}
						menuShouldBlockScroll={true}
						screenReaderStatus={''}
					/>
				);
			};
		`,
		`
			import Foo from '@atlaskit/select';

			const App = () => {
				return (
					<Foo />
				);
			};
		`,
		'should remove all deleted props with aliased import name',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@foo/bar';

			const App = () => {
				return (
					<Select
						aria-errormessage={''}
						aria-live={''}
						ariaLiveMessages={''}
						captureMenuOnScroll={true}
						delimiter={''}
						isRTL={true}
						menuShouldBlockScroll={true}
						screenReaderStatus={''}
					/>
				);
			};
		`,
		`
			import Select from '@foo/bar';

			const App = () => {
				return (
					<Select
						aria-errormessage={''}
						aria-live={''}
						ariaLiveMessages={''}
						captureMenuOnScroll={true}
						delimiter={''}
						isRTL={true}
						menuShouldBlockScroll={true}
						screenReaderStatus={''}
					/>
				);
			};
		`,
		'should not mutate if not from @atlaskit/select',
	);

	[
		'Select',
		'AsyncSelect',
		'CheckboxSelect',
		'CountrySelect',
		'CreatableSelect',
		'PopupSelect',
		'RadioSelect',
	].forEach((identifier) => {
		const variant = identifier === `Select` ? 'Select' : `{ ${identifier} }`;
		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return (
						<${identifier}
							aria-errormessage={''}
							aria-live={''}
							ariaLiveMessages={''}
							captureMenuOnScroll={true}
							delimiter={''}
							isRTL={true}
							menuShouldBlockScroll={true}
							screenReaderStatus={''}
						/>
					);
				};
      		`,
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return (
						<${identifier} />
					);
				};
      		`,
			`should remove all deleted props for ${identifier} `,
		);

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} aria-invalid={true} aria-label={''} aria-labelledby={''} disabled={''} />;
				};
      		`,
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} isInvalid={true} label={''} labelId={''} isDisabled={''} />;
				};
      		`,
			`should transform all replaced props for ${identifier}`,
		);

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} validationState='error' />;
				};
			`,
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} isInvalid />;
				};
			`,
			`should transform validationState="error" to isInvalid for ${identifier}`,
		);

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} validationState = 'default' />;
				};
			`,
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} />;
				};
			`,
			`should remove validationState when set to "default" for ${identifier}`,
		);

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} validationState = 'success' />;
				};
			`,
			`
				import ${variant} from '@atlaskit/select';

				const App = () => {
					return <${identifier} />;
				};
			`,
			`should remove validationState when set to "success" for ${identifier}`,
		);

		// TODO: Enable once we have cleaned up validationState
		// defineInlineTest(
		// 	{ ...transformer, parser: 'tsx' },
		// 	{},
		// 	`
		//       import Select from '@atlaskit/select';

		//       const App = () => {
		//         return (
		//           <${identifier}
		// 						validationState={value}
		// 					/>
		//         )
		//       }
		//     `,
		// 	`
		//       import Select from '@atlaskit/select';

		//       const App = () => {
		//         return (
		//           <${identifier}
		// 						validationState={!value}
		// 					/>
		//         );
		//       }
		//     `,
		// 	'should transform validationState to isInvalid and negate when an expression is provided"',
		// );

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				const App = () => {
					return (
						<${identifier}
							aria-errormessage={''}
							aria-live={''}
							ariaLiveMessages={''}
							captureMenuOnScroll={true}
							delimiter={''}
							isRTL={true}
							menuShouldBlockScroll={true}
							screenReaderStatus={''}
						/>
					);
				};
			`,
			`
				const App = () => {
					return (
						<${identifier}
							aria-errormessage={''}
							aria-live={''}
							ariaLiveMessages={''}
							captureMenuOnScroll={true}
							delimiter={''}
							isRTL={true}
							menuShouldBlockScroll={true}
							screenReaderStatus={''}
						/>
					);
				};
			`,
			'should not mutate JSX if import is missing',
		);

		defineInlineTest(
			{ ...transformer, parser: 'tsx' },
			{},
			`
				import ${identifier === 'Select' ? `Ak${identifier}` : `{${identifier} as Ak${identifier}}`} from '@atlaskit/select';

				const App = () => {
					return (
						<Ak${identifier}
							aria-errormessage={''}
							aria-live={''}
							ariaLiveMessages={''}
							captureMenuOnScroll={true}
							delimiter={''}
							isRTL={true}
							menuShouldBlockScroll={true}
							screenReaderStatus={''}
						/>
					);
				};
      		`,
			`
				import ${identifier === 'Select' ? `Ak${identifier}` : `{${identifier} as Ak${identifier}}`} from '@atlaskit/select';

				const App = () => {
					return (
						<Ak${identifier} />
					);
				};
      		`,
			`should handle named imports for ${identifier} `,
		);
	});

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select/default';

			const App = () => {
				return <Select aria-label="Pick one" disabled />;
			};
		`,
		`
			import Select from '@atlaskit/select/default';

			const App = () => {
				return <Select label="Pick one" isDisabled />;
			};
		`,
		'should handle Select imported from a subpath entry point',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return (
					<Select
						components={{ Option: (p) => <div aria-live="polite" {...p} /> }}
						formatOptionLabel={() => <span aria-label="nested">x</span>}
					/>
				);
			};
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return (
					<Select
						components={{ Option: (p) => <div aria-live="polite" {...p} /> }}
						formatOptionLabel={() => <span aria-label="nested">x</span>}
					/>
				);
			};
		`,
		'should not change JSX nested inside attribute values',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return <Select label="Visible" aria-label="Duplicate" />;
			};
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return <Select label="Visible" aria-label="Duplicate" />;
			};
		`,
		'should not create a duplicate prop when the replacement already exists',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = ({ value, count, error, a, b, flag, isInvalid }) => {
				return (
					<>
						<Select validationState={count > 1 ? 'error' : 'default'} />
						<Select validationState={!value ? 'default' : 'error'} />
						<Select validationState={value} />
						<Select validationState={error ? 'error' : 'default'} />
						<Select validationState={a || b ? 'error' : undefined} />
						<Select validationState={flag ? 'default' : 'error'} />
						<Select validationState={isInvalid === true ? 'error' : null} />
					</>
				);
			};
		`,
		`
			import Select from '@atlaskit/select';

			const App = ({ value, count, error, a, b, flag, isInvalid }) => {
				return (
					<>
						<Select isInvalid={count > 1} />
						<Select isInvalid={!!value} />
						<Select isInvalid={value === 'error'} />
						<Select isInvalid={!!error} />
						<Select isInvalid={!!(a || b)} />
						<Select isInvalid={!flag} />
						<Select isInvalid={isInvalid === true} />
					</>
				);
			};
		`,
		'should transform validationState expressions to isInvalid',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return (
					<Select
						aria-label="Name"
						aria-labelledby="heading"
						aria-invalid
						disabled
						aria-live="polite"
						menuShouldBlockScroll
						isRTL
						validationState="error"
					/>
				);
			};
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => {
				return (
					<Select
						label="Name"
						labelId="heading"
						aria-invalid
						disabled
						aria-live="polite"
						menuShouldBlockScroll
						isInvalid
					/>
				);
			};
		`,
		'should only make behaviour-preserving changes with safeOnly',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => <Select aria-invalid={hasError} validationState={state} />;
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => <Select aria-invalid={hasError} isInvalid={state === 'error'} />;
		`,
		'should not rename aria-invalid when validationState also becomes isInvalid',
	);

	it('should keep exact offsets with CRLF line endings and mixed indentation', () => {
		const jscodeshift = require('jscodeshift').withParser('tsx');
		const source = [
			"import Select from '@atlaskit/select';",
			'',
			"const s = '\t\ttabs';",
			'const App = () => (',
			'\t  <Select',
			'\t\t  isRTL',
			'\t\t  aria-label="Name"',
			'\t  />',
			');',
			'',
		].join('\r\n');
		const output = transformer.default(
			{ path: 'test.tsx', source },
			{ jscodeshift, j: jscodeshift, stats: () => {}, report: () => {} } as any,
			{},
		);
		expect(output).toBe(
			[
				"import Select from '@atlaskit/select';",
				'',
				"const s = '\t\ttabs';",
				'const App = () => (',
				'\t  <Select',
				'\t\t  label="Name"',
				'\t  />',
				');',
				'',
			].join('\r\n'),
		);
	});

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import { AsyncCreatableSelect } from '@atlaskit/select';
			import { SelectWithoutAnalytics } from '@atlaskit/select/select-without-analytics';

			const A = () => <AsyncCreatableSelect isRTL aria-label="A" />;
			const B = () => <SelectWithoutAnalytics isRTL aria-label="B" />;
		`,
		`
			import { AsyncCreatableSelect } from '@atlaskit/select';
			import { SelectWithoutAnalytics } from '@atlaskit/select/select-without-analytics';

			const A = () => <AsyncCreatableSelect label="A" />;
			const B = () => <SelectWithoutAnalytics label="B" />;
		`,
		'should handle AsyncCreatableSelect and SelectWithoutAnalytics named imports',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => <Select aria-invalid validationState="default" />;
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => <Select isInvalid />;
		`,
		'should rename aria-invalid when validationState is only removed',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					screenReaderStatus={() => <Select isRTL aria-label="Inner" />}
					aria-label="Outer"
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					label="Outer"
				/>
			);
		`,
		'should not overlap edits for a Select inside a removed prop',
	);

	it('should keep exact offsets when os.EOL is CRLF, as on Windows', () => {
		let output: string | undefined;
		jest.isolateModules(() => {
			jest.doMock('os', () => ({ ...jest.requireActual('os'), EOL: '\r\n' }));
			const jscodeshift = require('jscodeshift').withParser('tsx');
			const isolated = require('../18.3.0-select-props');
			output = isolated.default(
				{
					path: 'test.tsx',
					source:
						'import Select from \'@atlaskit/select\';\n\nconst App = () => (\n\t<Select\n\t\tisRTL\n\t\taria-label="Name"\n\t/>\n);\n',
				},
				{ jscodeshift, j: jscodeshift, stats: () => {}, report: () => {} } as any,
				{},
			);
		});
		expect(output).toBe(
			'import Select from \'@atlaskit/select\';\n\nconst App = () => (\n\t<Select\n\t\tlabel="Name"\n\t/>\n);\n',
		);
	});
});
