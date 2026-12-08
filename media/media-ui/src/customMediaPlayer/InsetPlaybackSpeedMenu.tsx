import React, { useRef, useState } from 'react';

import { mergeRefs } from 'use-callback-ref';

import { ThemeProvider } from '@atlaskit/app-provider/theme-provider';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { CustomTriggerProps } from '@atlaskit/dropdown-menu/types';
import type { OptionType } from '@atlaskit/select/types';

import { useIsInsetFullscreen } from './insetViewerContext/useIsInsetFullscreen';

type InsetPlaybackSpeedMenuProps = {
	label: string;
	options: readonly OptionType[];
	value: number;
	onChange: (playbackSpeed: number) => void;
	trigger: (triggerProps: CustomTriggerProps) => React.ReactElement;
};

// The inset Media Viewer's playback speed menu, the ADS dropdown. It renders next to its trigger, so
// it stays above the viewer and inside the player's fullscreen element.
export const InsetPlaybackSpeedMenu = ({
	label,
	options,
	value,
	onChange,
	trigger,
}: InsetPlaybackSpeedMenuProps): React.JSX.Element => {
	const isInsetFullscreen = useIsInsetFullscreen();
	const [isOpen, setIsOpen] = useState(false);
	const triggerElementRef = useRef<HTMLElement | null>(null);
	const menu = (
		<DropdownMenu
			isOpen={isOpen}
			onOpenChange={(attrs) => setIsOpen(attrs.isOpen)}
			menuLabel={label}
			placement="top"
			shouldRenderToParent
			trigger={({ triggerRef, ...triggerProps }) =>
				trigger({ ...triggerProps, triggerRef: mergeRefs([triggerRef, triggerElementRef]) })
			}
		>
			<DropdownItemGroup title={label}>
				{options.map((option) => {
					const isSelected = option.value === value;
					return (
						// Each speed is a radio item, so the selected one is announced as checked. ADS keeps the
						// menu open when a radio item is picked, so picking one closes it here, and
						// `returnFocusRef` puts focus back on the trigger.
						<DropdownItem
							key={option.value}
							role="menuitemradio"
							aria-checked={isSelected}
							aria-current={undefined}
							isSelected={isSelected}
							returnFocusRef={triggerElementRef}
							onClick={() => {
								onChange(Number(option.value));
								setIsOpen(false);
							}}
						>
							{option.label}
						</DropdownItem>
					);
				})}
			</DropdownItemGroup>
		</DropdownMenu>
	);
	// The fullscreen footer is always dark, so the menu takes the dark theme there.
	return isInsetFullscreen ? <ThemeProvider defaultColorMode="dark">{menu}</ThemeProvider> : menu;
};
