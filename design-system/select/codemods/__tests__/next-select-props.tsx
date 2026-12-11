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

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import AkSelect from '@atlaskit/select';

			const App = () => (
				<AkSelect
					aria-label="Location"
					validationState={errorState ? 'error' : 'default'}
					isRTL
					{...fieldProps}
				/>
			);
		`,
		`
			import AkSelect from '@atlaskit/select';

			const App = () => (
				<AkSelect
					aria-label="Location"
					validationState={errorState ? 'error' : 'default'}
					{...fieldProps}
				/>
			);
		`,
		'should only make no-op removals with safeOnly when the element has a spread',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import { AsyncSelect } from '@atlaskit/select';

			const App = () => (
				<AsyncSelect
					value={value}
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					validationState={isInvalid === true ? 'error' : null}
					// @ts-expect-error - TS2322 - Type 'X' is not assignable to type 'Y'.
					closeMenuOnScroll={onCloseMenuOnScroll}
				/>
			);
		`,
		`
			import { AsyncSelect } from '@atlaskit/select';

			const App = () => (
				<AsyncSelect
					value={value}
					isInvalid={isInvalid === true}
					// @ts-expect-error - TS2322 - Type 'X' is not assignable to type 'Y'.
					closeMenuOnScroll={onCloseMenuOnScroll}
				/>
			);
		`,
		'should remove a ValidationState ts-expect-error together with validationState',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					validationState={x ? 'error' : null} options={opts as Foo}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					validationState={x ? 'error' : null} options={opts as Foo}
				/>
			);
		`,
		'should leave validationState under a ValidationState ts-expect-error alone with safeOnly when the line has other code',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					validationState={x ? 'error' : null} options={opts as Foo}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					isInvalid={!!x} options={opts as Foo}
				/>
			);
		`,
		'should convert validationState but keep a ts-expect-error that may cover other code on its line',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
					// @ts-expect-error - TS2322 - Type '"error" | null' is not assignable to type 'ValidationState | undefined'.
					validationState={isInvalid === true ? 'error' : null}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
					isInvalid={isInvalid === true}
				/>
			);
		`,
		'should remove a ValidationState ts-expect-error together with validationState in default mode',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
					// @ts-expect-error - isRTL is not a Select prop
					isRTL
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
				/>
			);
		`,
		'should remove a ts-expect-error together with a removed prop on its own line in default mode',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something on this line
					isRTL value={value as any}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something on this line
					value={value as any}
				/>
			);
		`,
		'should remove a prop but keep a ts-expect-error that may cover other code on its line in default mode',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something unrelated
					validationState={state}
					// @ts-expect-error - something unrelated
					aria-label="Name"
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something unrelated
					validationState={state}
					// @ts-expect-error - something unrelated
					aria-label="Name"
				/>
			);
		`,
		'should leave props under an unrelated ts-expect-error alone with safeOnly',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
					// @ts-expect-error - isRTL is not a Select prop
					isRTL
					// @ts-expect-error - TS2322 - Type 'X' is not assignable to type 'Y'.
					closeMenuOnScroll={onCloseMenuOnScroll}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					value={value}
					// @ts-expect-error - TS2322 - Type 'X' is not assignable to type 'Y'.
					closeMenuOnScroll={onCloseMenuOnScroll}
				/>
			);
		`,
		'should remove a ts-expect-error together with a removed prop on its own line',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{ safeOnly: true },
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something on this line
					isRTL value={value as any}
				/>
			);
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => (
				<Select
					// @ts-expect-error - something on this line
					isRTL value={value as any}
				/>
			);
		`,
		'should leave a removed prop under a ts-expect-error alone with safeOnly when the line has other code',
	);

	defineInlineTest(
		{ ...transformer, parser: 'tsx' },
		{},
		`
			import Select from '@atlaskit/select';

			const App = () => <Select aria-label="Name" {...rest} />;
		`,
		`
			import Select from '@atlaskit/select';

			const App = () => <Select label="Name" {...rest} />;
		`,
		'should still rename props next to a spread in default mode',
	);

	describe('ts-expect-error and ts-ignore directives', () => {
		const run = (lines: string[], options: { safeOnly?: boolean }, eol = '\n') => {
			const jscodeshift = require('jscodeshift').withParser('tsx');
			const source = ["import Select from '@atlaskit/select';", '', ...lines, ''].join(eol);
			const output = transformer.default(
				{ path: 'test.tsx', source },
				{ jscodeshift, j: jscodeshift, stats: () => {}, report: () => {} } as any,
				options,
			);
			// The transformer returns nothing when it makes no change.
			return (output ?? source).split(eol).slice(2, -1);
		};
		const safeOnly = { safeOnly: true };

		it('should remove a directive with its prop when comment lines follow the directive', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error - long reason',
				'\t\t// continued here',
				'\t\tisRTL',
				'\t\t// @ts-expect-error - ValidationState',
				'\t\t// continued here',
				"\t\tvalidationState={x ? 'error' : null}",
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			const expected = [
				'const App = () => (',
				'\t<Select',
				'\t\tisInvalid={!!x}',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			expect(run(input, safeOnly)).toEqual(expected);
			expect(run(input, {})).toEqual(expected);
		});

		it('should leave a rename under a directive with comment lines alone with safeOnly', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error - long reason',
				'\t\t// continued here',
				'\t\taria-label={x}',
				'\t/>',
				');',
			];
			expect(run(input, safeOnly)).toEqual(input);
		});

		it('should remove a directive with its prop when a blank line follows the directive', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error',
				'',
				'\t\tisRTL',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			const expected = ['const App = () => (', '\t<Select', '\t\tvalue={v}', '\t/>', ');'];
			expect(run(input, safeOnly)).toEqual(expected);
			expect(run(input, {})).toEqual(expected);
		});

		it('should remove a block-comment directive with its prop and leave renames alone with safeOnly', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t/* @ts-expect-error */',
				'\t\tisRTL',
				'\t\t/* @ts-expect-error */',
				'\t\taria-label={x}',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			expect(run(input, safeOnly)).toEqual([
				'const App = () => (',
				'\t<Select',
				'\t\t/* @ts-expect-error */',
				'\t\taria-label={x}',
				'\t\tvalue={v}',
				'\t/>',
				');',
			]);
		});

		it('should not delete a block comment that wraps or follows a directive', () => {
			const wrapped = [
				'const App = () => (',
				'\t<Select',
				'\t\t/*',
				'\t\t// @ts-expect-error',
				'\t\t*/',
				'\t\tisRTL',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			const between = [
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error',
				'\t\t/* unrelated note */',
				'\t\tisRTL',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			// safeOnly leaves the prop for a human.
			expect(run(wrapped, safeOnly)).toEqual(wrapped);
			expect(run(between, safeOnly)).toEqual(between);
			// Default mode removes only the prop and keeps every comment line.
			const withoutProp = (lines: string[]) => lines.filter((line) => line !== '\t\tisRTL');
			expect(run(wrapped, {})).toEqual(withoutProp(wrapped));
			expect(run(between, {})).toEqual(withoutProp(between));
		});

		it('should keep a directive inside a multi-line block comment with safeOnly', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t/*',
				'\t\t * @ts-expect-error',
				'\t\t */',
				'\t\tisRTL',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			expect(run(input, safeOnly)).toEqual(input);
		});

		it('should leave props alone with safeOnly under a directive trailing the line above', () => {
			const first = [
				'const App = () => (',
				'\t<Select // @ts-expect-error',
				'\t\tisRTL',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			const second = [
				'const App = () => (',
				'\t<Select // @ts-expect-error',
				'\t\tvalidationState="error"',
				'\t/>',
				');',
			];
			const third = [
				'const App = () => (',
				'\t<Select',
				'\t\tvalue={v} // @ts-expect-error',
				'\t\tisRTL',
				'\t/>',
				');',
			];
			expect(run(first, safeOnly)).toEqual(first);
			expect(run(second, safeOnly)).toEqual(second);
			expect(run(third, safeOnly)).toEqual(third);
		});

		it('should treat ts-ignore like ts-expect-error', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t// @ts-ignore',
						'\t\tisRTL',
						'\t\t// @ts-ignore',
						'\t\taria-label={x}',
						'\t/>',
						');',
					],
					safeOnly,
				),
			).toEqual([
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-ignore',
				'\t\taria-label={x}',
				'\t/>',
				');',
			]);
		});

		it('should remove consecutive props each with a directive, with or without a space', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error',
				'\t\tisRTL',
				'\t\t//@ts-expect-error',
				'\t\tcaptureMenuOnScroll',
				'\t\tvalue={v}',
				'\t/>',
				');',
			];
			const expected = ['const App = () => (', '\t<Select', '\t\tvalue={v}', '\t/>', ');'];
			expect(run(input, safeOnly)).toEqual(expected);
			expect(run(input, {})).toEqual(expected);
		});

		it('should remove a directive with its prop when every attribute is removed', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t// @ts-expect-error',
						'\t\tisRTL',
						'\t/>',
						');',
					],
					safeOnly,
				),
			).toEqual(['const App = () => (', '\t<Select', '\t/>', ');']);
		});

		it('should remove a ValidationState directive with a removed validationState', () => {
			const input = [
				'const App = () => (',
				'\t<Select',
				'\t\tvalue={v}',
				'\t\t// @ts-expect-error - ValidationState',
				'\t\tvalidationState={null}',
				'\t/>',
				');',
			];
			const expected = ['const App = () => (', '\t<Select', '\t\tvalue={v}', '\t/>', ');'];
			expect(run(input, safeOnly)).toEqual(expected);
			expect(run(input, {})).toEqual(expected);
		});

		it('should keep exact offsets for a directive with CRLF line endings', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t// @ts-expect-error',
						'\t\tisRTL',
						'\t\t// @ts-expect-error - ValidationState',
						'\t\tvalidationState="error"',
						'\t\tvalue={v}',
						'\t/>',
						');',
					],
					safeOnly,
					'\r\n',
				),
			).toEqual([
				'const App = () => (',
				'\t<Select',
				'\t\tisInvalid',
				'\t\tvalue={v}',
				'\t/>',
				');',
			]);
		});

		it('should remove a directive with its prop next to a spread with safeOnly', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t{...rest}',
						'\t\t// @ts-expect-error',
						'\t\tisRTL',
						'\t\taria-label="Name"',
						'\t/>',
						');',
					],
					safeOnly,
				),
			).toEqual([
				'const App = () => (',
				'\t<Select',
				'\t\t{...rest}',
				'\t\taria-label="Name"',
				'\t/>',
				');',
			]);
		});

		it('should rename a prop and keep its directive in default mode', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t// @ts-expect-error',
						'\t\taria-label={x}',
						'\t/>',
						');',
					],
					{},
				),
			).toEqual([
				'const App = () => (',
				'\t<Select',
				'\t\t// @ts-expect-error',
				'\t\tlabel={x}',
				'\t/>',
				');',
			]);
		});

		it('should remove an outer prop with its directive and leave nested Select edits out', () => {
			expect(
				run(
					[
						'const App = () => (',
						'\t<Select',
						'\t\t// @ts-expect-error',
						'\t\tscreenReaderStatus={() => <Select isRTL />}',
						'\t\tvalue={v}',
						'\t/>',
						');',
					],
					{},
				),
			).toEqual(['const App = () => (', '\t<Select', '\t\tvalue={v}', '\t/>', ');']);
		});
	});
});
