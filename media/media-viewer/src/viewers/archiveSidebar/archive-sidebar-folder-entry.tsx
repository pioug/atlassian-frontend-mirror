import React from 'react';

import { type WrappedComponentProps, injectIntl } from 'react-intl';
import { type ZipEntry } from 'unzipit';

import Folder24Icon from '@atlaskit/icon-file-type/glyph/folder/24';
import type { MediaClient } from '@atlaskit/media-client/media-client';
import { MediaTypeIcon } from '@atlaskit/media-ui/media-type-icon';
import { messages } from '@atlaskit/media-ui/messages';

import type { ArchiveViewerError } from '../../ArchiveViewerError';
import { type WithInsetViewerProps, withInsetViewer } from '../../insetViewerContext';
import { getMediaTypeFromFilename } from '../../utils/getMediaTypeFromFilename';
import { isMacPrivateFile } from '../../utils/isMacPrivateFile';
import { ArchiveDownloadButton } from './archive-download-button';
import { ArchiveSidebarFileEntryWrapper } from './archive-sidebar-file-entry-wrapper';
import { ArchiveSidebarFolderWrapper } from './archive-sidebar-folder-wrapper';
import { CustomButtonItem } from './custom-button-item';
import { downloadArchiveEntry } from './download-archive-entry';
import { SidebarItemWrapper } from './sidebar-item-wrapper';

type Entries = { [key: string]: ZipEntry };

export interface ArchiveSidebarFolderProps {
	root: string;
	entries: Entries;
	onEntrySelected: (selectedEntry: ZipEntry) => void;
	hideHeader?: boolean;
	name?: string;
	mediaClient: MediaClient;
	isArchiveEntryLoading: boolean;
	onError: (error: ArchiveViewerError, entry?: ZipEntry) => void;
	shouldRenderAbuseModal: boolean;
	fileId?: string;
	selectedEntryName?: string;
}

class ArchiveSidebarFolderEntryBase extends React.Component<
	ArchiveSidebarFolderProps & WrappedComponentProps & WithInsetViewerProps,
	{ isAbuseModalOpen: boolean }
> {
	state = { isAbuseModalOpen: false };

	renderEntry = (entry: ZipEntry) => {
		const { root, onEntrySelected, mediaClient, selectedEntryName } = this.props;
		const onClick = () => onEntrySelected(entry);
		const isSelected = !!selectedEntryName && entry.name === selectedEntryName;

		return (
			<ArchiveSidebarFileEntryWrapper key={entry.name} index={entry.name} isSelected={isSelected}>
				<SidebarItemWrapper>
					<CustomButtonItem
						iconBefore={this.renderEntryIcon(entry)}
						onClick={onClick}
						isSelected={isSelected}
					>
						{this.formatName(root, entry.name)}
					</CustomButtonItem>
				</SidebarItemWrapper>
				{entry.isDirectory
					? null
					: this.renderDownloadButton(entry, root, mediaClient.config.enforceDataSecurityPolicy)}
			</ArchiveSidebarFileEntryWrapper>
		);
	};

	private renderEntryIcon = (entry: ZipEntry) => {
		if (entry.isDirectory) {
			return <Folder24Icon label="Folder" />;
		}
		const mediaType = getMediaTypeFromFilename(entry.name);
		// The inset viewer's rows size and align the icon themselves, so it has no padding of its own.
		return (
			<MediaTypeIcon type={mediaType} spacing={this.props.isInsetViewer ? 'none' : undefined} />
		);
	};

	private renderDownloadButton = (
		entry: ZipEntry,
		root: string,
		enforceDataSecurityPolicy?: boolean,
	) => {
		const { shouldRenderAbuseModal, intl } = this.props;

		const tooltip = enforceDataSecurityPolicy
			? intl.formatMessage(messages.download_disabled_security_policy)
			: undefined;
		const downloadFn = () => this.downloadZipEntry(entry, root);

		return (
			<ArchiveDownloadButton
				downloadFn={downloadFn}
				shouldRenderAbuseModal={shouldRenderAbuseModal}
				isDisabled={enforceDataSecurityPolicy}
				tooltip={tooltip}
			/>
		);
	};

	private downloadZipEntry = async (entry: ZipEntry, root: string) => {
		try {
			await downloadArchiveEntry(entry, this.formatName(root, entry.name), this.props.fileId);
		} catch (error) {
			this.props.onError(error as ArchiveViewerError, entry);
		}
	};

	private formatName(root: string, name: string) {
		return name.replace(root, '');
	}

	private renderSidebarContent(root: string, entries: Entries) {
		const navItems = new Map<string, ZipEntry>();

		for (const value of Object.values(entries)) {
			const { name } = value;
			if (!name.startsWith(root) || isMacPrivateFile(name)) {
				continue;
			}

			const paths = name.replace(root, '').split('/').filter(Boolean);

			if (paths.length > 1) {
				// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
				if (!navItems.has(paths[0])) {
					// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
					navItems.set(paths[0], {
						name: `${root}${paths[0]}/`,
						isDirectory: true,
					} as ZipEntry);
				}
			} else if (paths.length === 1) {
				// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
				navItems.set(paths[0], value);
			}
		}

		return Array.from(navItems.values()).map(this.renderEntry);
	}

	render() {
		const { root, entries } = this.props;

		return (
			<ArchiveSidebarFolderWrapper>
				{this.renderSidebarContent(root, entries)}
			</ArchiveSidebarFolderWrapper>
		);
	}
}

export const ArchiveSidebarFolderEntry: React.ForwardRefExoticComponent<
	ArchiveSidebarFolderProps & React.RefAttributes<any>
> = withInsetViewer(injectIntl(ArchiveSidebarFolderEntryBase));
