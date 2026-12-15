import React from 'react';

import { screen, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createIntl, IntlProvider, RawIntlProvider } from 'react-intl';

import { Text } from '@atlaskit/primitives/compiled/text';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import { defaultAddReactionTooltip, Trigger } from './Trigger';

const mockIcon = <div>CoolIcon</div>;

function inLanguage(children: React.ReactNode, locale = 'fr', messages?: Record<string, string>) {
	return (
		<IntlProvider locale={locale} messages={messages}>
			<div lang={locale}>{children}</div>
		</IntlProvider>
	);
}

describe('@atlaskit/reactions/components/Trigger', () => {
	mockReactDomWarningGlobal();

	it('should not have accessibility violations', async () => {
		const { container } = renderWithIntl(<Trigger tooltipContent="" />);
		await expect(container).toBeAccessible();
	});

	it('should render a button', async () => {
		renderWithIntl(<Trigger tooltipContent="" />);
		const btn = await screen.findByTestId('render-trigger-button');
		expect(btn).toBeInTheDocument();
	});

	it('should render "Add a reaction" text when showAddReactionText is true', async () => {
		renderWithIntl(<Trigger tooltipContent="" showAddReactionText />);
		await screen.findByTestId('render-trigger-button');
		const addReactionText = screen.getByText('Add a reaction');
		expect(addReactionText).toBeInTheDocument();
		expect(addReactionText).toHaveCompiledCss('margin-left', 'var(--ds-space-050,4px)');
	});

	it('should not render tooltip when showAddReactionText is true', async () => {
		const user = userEvent.setup();
		renderWithIntl(<Trigger tooltipContent="" showAddReactionText />);
		const trigger = await screen.findByTestId('render-trigger-button');
		await user.hover(trigger);
		await screen.findByTestId('render-trigger-button');
		expect(screen.queryByTestId('render-tooltip-trigger')).not.toBeInTheDocument();
	});

	it('should render tooltip with correct content when showAddReactionText is false', async () => {
		const user = userEvent.setup();
		renderWithIntl(<Trigger tooltipContent="test tooltip" />);
		const trigger = await screen.findByTestId('render-trigger-button');
		await user.hover(trigger);
		const tooltip = await screen.findByTestId('render-tooltip-trigger');
		expect(tooltip).toHaveTextContent('test tooltip');
	});

	it('should render custom text when reactionPickerTriggerText is passed in', async () => {
		renderWithIntl(
			<Trigger tooltipContent="" showAddReactionText reactionPickerTriggerText="Add new" />,
		);
		await screen.findByLabelText('Add a reaction');
		const customReactionText = screen.getByText('Add new');
		expect(customReactionText).toBeInTheDocument();
	});

	it('should have miniMode css when miniMode is true', async () => {
		renderWithIntl(<Trigger tooltipContent="" miniMode />);

		const button = await screen.findByTestId('render-trigger-button');
		expect(button).toBeInTheDocument();
	});

	it('should have full width styles on render trigger container when fullWidthSelectorTrayReactionPickerTrigger is true', async () => {
		renderWithIntl(<Trigger tooltipContent="" fullWidthSelectorTrayReactionPickerTrigger />);
		const button = await screen.findByTestId('render-trigger-container');
		expect(button).toBeInTheDocument();
		expect(button).toHaveCompiledCss('width', '100%');
	});

	it('should disable the button when disabled is true', async () => {
		renderWithIntl(<Trigger tooltipContent="" disabled />);
		const btn = await screen.findByRole('button');
		expect(btn).toBeInTheDocument();
		expect(btn).toHaveAttribute('disabled');
	});

	it('should call "onClick" when clicked', async () => {
		const user = userEvent.setup();
		const mockOnClick = jest.fn();
		renderWithIntl(<Trigger tooltipContent="" onClick={mockOnClick} />);
		const button = await screen.findByLabelText('Add a reaction');
		await user.click(button);
		expect(mockOnClick).toHaveBeenCalled();
	});

	it('should disable button', async () => {
		const user = userEvent.setup();
		const mockOnClick = jest.fn();
		renderWithIntl(<Trigger tooltipContent="" disabled onClick={mockOnClick} />);
		await user.click(await screen.findByLabelText('Add a reaction'));
		expect(mockOnClick).not.toHaveBeenCalled();
	});

	it('should have opaque css when showOpaqueBackground is true', async () => {
		renderWithIntl(<Trigger tooltipContent="" miniMode={false} showOpaqueBackground />);

		const button = await screen.findByTestId('render-trigger-button');
		expect(button).toBeInTheDocument();
		expect(button).toHaveCompiledCss('background-color', 'var(--ds-surface,#fff)');
	});

	it('should render custom icon if reactionPickerTriggerIcon is passed in', async () => {
		renderWithIntl(<Trigger tooltipContent="" reactionPickerTriggerIcon={mockIcon} />);

		const button = await screen.findByTestId('render-trigger-button');
		expect(button).toBeInTheDocument();
		const customIcon = await screen.findByText('CoolIcon');
		expect(customIcon).toBeInTheDocument();

		const defaultIcon = screen.queryByTestId('emoji-add-icon');
		expect(defaultIcon).not.toBeInTheDocument();
	});

	it('should render default icon reactionPickerTriggerIcon is not passed in', async () => {
		renderWithIntl(<Trigger tooltipContent="" />);

		const button = await screen.findByTestId('render-trigger-button');
		expect(button).toBeInTheDocument();
		const icon = await screen.findByTestId('emoji-add-icon');
		expect(icon).toBeInTheDocument();

		const customIcon = screen.queryByText('CoolIcon');
		expect(customIcon).not.toBeInTheDocument();
	});

	it('should render subtle trigger button', async () => {
		renderWithIntl(<Trigger tooltipContent="" subtleReactionsSummaryAndPicker />);

		const button = await screen.findByTestId('render-trigger-button');
		expect(button).toBeInTheDocument();
		expect(button).toHaveCompiledCss({
			minWidth: '24px',
			borderStyle: 'none',
		});
	});

	it('marks the focused button when its icon-only name falls back to English', async () => {
		passGate('a11y-42839-fix-for-translated-text');
		const user = userEvent.setup();
		const { container } = render(inLanguage(<Trigger tooltipContent="" />));

		await user.tab();

		const button = screen.getByRole('button', { name: 'Add a reaction' });
		expect(button).toHaveFocus();
		expect(button).toHaveAttribute('lang', 'en');
		await expect(container).toBeAccessible();
	});

	it('leaves the English fallback unmarked when the gate is off', () => {
		failGate('a11y-42839-fix-for-translated-text');
		render(inLanguage(<Trigger tooltipContent="" />));

		expect(screen.getByRole('button', { name: 'Add a reaction' })).not.toHaveAttribute('lang');
	});

	it('keeps a caller-supplied language and label when the gate is off', () => {
		failGate('a11y-42839-fix-for-translated-text');
		const ariaAttributes = { 'aria-label': 'Add an emoji', lang: 'en' };
		render(
			inLanguage(<Trigger tooltipContent="" ariaAttributes={ariaAttributes} />, 'fr', {
				'reaction-picker-trigger.add.reaction.message': 'Ajouter une réaction',
			}),
		);

		expect(screen.getByRole('button', { name: 'Add an emoji' })).toHaveAttribute('lang', 'en');
		expect(screen.getByTestId('emoji-add-icon')).toHaveAttribute(
			'aria-label',
			'Ajouter une réaction',
		);
	});

	it('keeps a caller-supplied language and label when the gate is on', () => {
		passGate('a11y-42839-fix-for-translated-text');
		const ariaAttributes = { 'aria-label': 'Add an emoji', lang: 'en' };
		render(
			inLanguage(<Trigger tooltipContent="" ariaAttributes={ariaAttributes} />, 'fr', {
				'reaction-picker-trigger.add.reaction.message': 'Ajouter une réaction',
			}),
		);

		expect(screen.getByRole('button', { name: 'Add an emoji' })).toHaveAttribute('lang', 'en');
		const icon = screen.getByTestId('emoji-add-icon');
		expect(icon).not.toHaveAttribute('aria-label');
		expect(icon).toHaveAttribute('aria-hidden', 'true');
	});

	it('skips the unused default translation for a custom icon and text when the gate is off', () => {
		failGate('a11y-42839-fix-for-translated-text');
		const onError = jest.fn();
		render(
			<IntlProvider locale="fr" onError={onError}>
				<Trigger
					tooltipContent=""
					showAddReactionText
					reactionPickerTriggerIcon={<span aria-hidden="true" />}
					reactionPickerTriggerText="Choisir une réaction"
				/>
			</IntlProvider>,
		);

		expect(screen.getByRole('button', { name: 'Choisir une réaction' })).toBeVisible();
		expect(onError).not.toHaveBeenCalled();
	});

	it.each([
		['fr', 'Ajouter une réaction'],
		['ja', 'リアクションを追加'],
	])('inherits the page language for a translated %s button name', (locale, name) => {
		passGate('a11y-42839-fix-for-translated-text');
		render(
			inLanguage(<Trigger tooltipContent="" />, locale, {
				'reaction-picker-trigger.add.reaction.message': name,
			}),
		);

		expect(screen.getByRole('button', { name })).not.toHaveAttribute('lang');
	});

	it.each(['en', 'en-GB', 'EN-us', 'en_US'])(
		'inherits the page language for the English locale %s',
		(locale) => {
			passGate('a11y-42839-fix-for-translated-text');
			// Intl formatters require hyphens. The trigger receives the locale exposed by its caller.
			const intl = createIntl({ locale: locale.replace('_', '-') });
			render(
				<RawIntlProvider value={{ ...intl, locale }}>
					<div lang={intl.locale}>
						<Trigger tooltipContent="" />
					</div>
				</RawIntlProvider>,
			);

			expect(screen.getByRole('button', { name: 'Add a reaction' })).not.toHaveAttribute('lang');
		},
	);

	it.each([
		['aria-label', { ariaAttributes: { 'aria-label': 'Choisir un émoji' } }],
		['aria-labelledby', { ariaAttributes: { 'aria-labelledby': 'reaction-label' } }],
		[
			'custom icon',
			{ reactionPickerTriggerIcon: <span role="img" aria-label="Choisir un émoji" /> },
		],
	] as const)('inherits the page language for a name supplied by %s', (_, props) => {
		passGate('a11y-42839-fix-for-translated-text');
		render(
			inLanguage(
				<>
					<Text id="reaction-label">Choisir un émoji</Text>
					<Trigger tooltipContent="" {...props} />
				</>,
			),
		);

		expect(screen.getByRole('button', { name: 'Choisir un émoji' })).not.toHaveAttribute('lang');
	});

	it('exposes the visible English fallback exactly once as the button name', () => {
		passGate('a11y-42839-fix-for-translated-text');
		render(inLanguage(<Trigger tooltipContent="" showAddReactionText />));

		const button = screen.getByRole('button', { name: 'Add a reaction' });
		expect(button).toHaveTextContent('Add a reaction');
		expect(button).toHaveAttribute('lang', 'en');
	});

	it.each([
		[
			'translated',
			undefined,
			{ 'reaction-picker-trigger.add.reaction.message': 'Ajouter une réaction' },
		],
		['custom', 'Ajouter une réaction', {}],
	] as const)('uses the %s visible text as the full accessible name', (_, text, messages) => {
		passGate('a11y-42839-fix-for-translated-text');
		render(
			inLanguage(
				<Trigger tooltipContent="" showAddReactionText reactionPickerTriggerText={text} />,
				'fr',
				messages,
			),
		);

		const button = screen.getByRole('button', { name: 'Ajouter une réaction' });
		expect(button).toHaveTextContent('Ajouter une réaction');
		expect(button).not.toHaveAttribute('lang');
	});

	it('does not request the default tooltip translation for a trigger with no tooltip', () => {
		failGate('a11y-42839-fix-for-translated-text');
		const onError = jest.fn();
		render(
			<IntlProvider
				locale="fr"
				messages={{ 'reaction-picker-trigger.add.reaction.message': 'Ajouter une réaction' }}
				onError={onError}
			>
				<Trigger tooltipContent="" />
			</IntlProvider>,
		);

		expect(screen.getByRole('button', { name: 'Ajouter une réaction' })).toBeInTheDocument();
		expect(onError).not.toHaveBeenCalled();
	});

	it('marks the untranslated default tooltip when the page language is not English', async () => {
		passGate('a11y-42839-fix-for-translated-text');
		failGate('platform_reactions_dedupe_picker_tooltip');
		render(
			<IntlProvider locale="fr">
				<Trigger tooltipContent={defaultAddReactionTooltip} />
			</IntlProvider>,
		);

		await userEvent.setup().hover(await screen.findByRole('button', { name: 'Add a reaction' }));

		expect(await screen.findByTestId('render-tooltip-trigger')).toHaveTextContent('Add reaction');
		expect(
			screen.getByTestId('render-tooltip-trigger').querySelector('[lang="en"]'),
		).toHaveTextContent('Add reaction');
	});

	it('reads the translated default tooltip only when it appears and leaves its language inherited', async () => {
		passGate('a11y-42839-fix-for-translated-text');
		const readTooltip = jest.fn(() => 'Réagir');
		render(
			inLanguage(<Trigger tooltipContent={defaultAddReactionTooltip} />, 'fr', {
				'reaction-picker-trigger.add.reaction.message': 'Ajouter une réaction',
				get 'fabric.reactions.add'() {
					return readTooltip();
				},
			}),
		);

		const button = screen.getByRole('button', { name: 'Ajouter une réaction' });
		expect(readTooltip).not.toHaveBeenCalled();
		await userEvent.setup().hover(button);

		const tooltip = await screen.findByTestId('render-tooltip-trigger');
		expect(readTooltip).toHaveBeenCalled();
		expect(tooltip).toHaveTextContent('Réagir');
		expect(tooltip).not.toHaveAttribute('lang', 'en');
		expect(tooltip.querySelector('[lang="en"]')).toBeNull();
	});

	it('preserves popup state and the controls relationship supplied by the caller', () => {
		renderWithIntl(
			<>
				<Trigger
					tooltipContent=""
					ariaAttributes={{ 'aria-expanded': true, 'aria-controls': 'picker-panel' }}
				/>
				<div id="picker-panel">Pick a reaction</div>
			</>,
		);

		expect(screen.getByRole('button', { name: 'Add a reaction', expanded: true })).toHaveAttribute(
			'aria-controls',
			'picker-panel',
		);
	});
});
