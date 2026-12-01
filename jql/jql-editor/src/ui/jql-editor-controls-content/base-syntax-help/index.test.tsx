import React from 'react';

import { render, screen } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { BaseSyntaxHelp } from './index';

const LEGACY_URL = 'https://confluence.atlassian.com/display/SERVICEDESKCLOUD/Advanced+searching';
const JIRA_CLOUD_URL =
	'https://support.atlassian.com/jira-software-cloud/docs/use-advanced-search-with-jira-query-language-jql/';

const LABEL = 'Syntax help';

const renderSyntaxHelp = () => render(<BaseSyntaxHelp label={LABEL} onClick={jest.fn()} />);

describe('BaseSyntaxHelp', () => {
	describe.each([
		['visual refresh on', true],
		['visual refresh off', false],
	])('%s', (_, visualRefresh) => {
		beforeEach(() => {
			if (visualRefresh) {
				passGate('platform-component-visual-refresh');
			} else {
				failGate('platform-component-visual-refresh');
			}
		});

		it('links to the Jira Cloud JQL guide when jira_link_fixes_fe_work_items_help is enabled', () => {
			passGate('jira_link_fixes_fe_work_items_help');

			renderSyntaxHelp();

			expect(screen.getByRole('link', { name: LABEL })).toHaveAttribute('href', JIRA_CLOUD_URL);
		});

		it('links to the legacy guide when jira_link_fixes_fe_work_items_help is disabled', () => {
			failGate('jira_link_fixes_fe_work_items_help');

			renderSyntaxHelp();

			expect(screen.getByRole('link', { name: LABEL })).toHaveAttribute('href', LEGACY_URL);
		});
	});
});
