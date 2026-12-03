export type { BadgeProps, TBadge } from './BadgeProps.codegen';
export type { BoxProps, TBox } from './BoxProps.codegen';
export type { ButtonGroupProps, TButtonGroup } from './ButtonGroupProps.codegen';
export type { ButtonProps, TButton } from './ButtonProps.codegen';
export type { CheckboxProps, TCheckbox } from './CheckboxProps.codegen';
export type { CalendarProps, TCalendar } from './CalendarProps.codegen';
export type { CheckboxGroupProps, TCheckboxGroup } from './CheckboxGroupProps.codegen';
export type { CodeBlockProps, TCodeBlock } from './CodeBlockProps.codegen';
export type { CodeProps, TCode } from './CodeProps.codegen';
export type { CommentProps, TComment } from './CommentProps.codegen';
export type { DatePickerProps, TDatePicker } from './DatePickerProps.codegen';
export type { DynamicTableProps, TDynamicTable } from './DynamicTableProps.codegen';
export type { EmptyStateProps, TEmptyState } from './EmptyStateProps.codegen';
export type { ErrorMessageProps, TErrorMessage } from './ErrorMessageProps.codegen';
export type { FileCardProps, TFileCard } from './FileCardProps.codegen';
export type { FlexProps, TFlex } from './FlexProps.codegen';
export type { FormFooterProps, TFormFooter } from './FormFooterProps.codegen';
export type { FormHeaderProps, TFormHeader } from './FormHeaderProps.codegen';
export type { FormProps, TForm } from './FormProps.codegen';
export type { FormSectionProps, TFormSection } from './FormSectionProps.codegen';
export type { GridProps, TGrid } from './GridProps.codegen';
export type { HeadingProps, THeading } from './HeadingProps.codegen';
export type { HelperMessageProps, THelperMessage } from './HelperMessageProps.codegen';
export type { IconProps, TIcon } from './IconProps.codegen';
export type { InlineProps, TInline } from './InlineProps.codegen';
export type { InlineEditProps, TInlineEdit } from './InlineEditProps.codegen';
export type { LabelProps, TLabel } from './LabelProps.codegen';
export type { LinkButtonProps, TLinkButton } from './LinkButtonProps.codegen';
export type { ListProps, TList } from './ListProps.codegen';
export type { ListItemProps, TListItem } from './ListItemProps.codegen';
export type { LoadingButtonProps, TLoadingButton } from './LoadingButtonProps.codegen';
export type { LozengeProps, TLozenge } from './LozengeProps.codegen';
export type { ModalBodyProps, TModalBody } from './ModalBodyProps.codegen';
export type { ModalFooterProps, TModalFooter } from './ModalFooterProps.codegen';
export type { ModalHeaderProps, TModalHeader } from './ModalHeaderProps.codegen';
export type { ModalProps, TModal } from './ModalProps.codegen';
export type { ModalTitleProps, TModalTitle } from './ModalTitleProps.codegen';
export type { ModalTransitionProps, TModalTransition } from './ModalTransitionProps.codegen';
export type { AtlassianIconProps, TAtlassianIcon } from './AtlassianIconProps.codegen';
export type { ProgressBarProps, TProgressBar } from './ProgressBarProps.codegen';
export type { ProgressTrackerProps, TProgressTracker } from './ProgressTrackerProps.codegen';
export type { RadioGroupProps, TRadioGroup } from './RadioGroupProps.codegen';
export type { RadioProps, TRadio } from './RadioProps.codegen';
export type { RangeProps, TRange } from './RangeProps.codegen';
export type {
	SectionMessageActionProps,
	TSectionMessageAction,
} from './SectionMessageActionProps.codegen';
export type { SectionMessageProps, TSectionMessage } from './SectionMessageProps.codegen';
export type { SelectProps, TSelect } from './SelectProps.codegen';
export type { SpinnerProps, TSpinner } from './SpinnerProps.codegen';
export type { StackProps, TStack } from './StackProps.codegen';
export type { TabListProps, TTabList } from './TabListProps.codegen';
export type { TabPanelProps, TTabPanel } from './TabPanelProps.codegen';
export type { TabProps, TTab } from './TabProps.codegen';
export type { TabsProps, TTabs } from './TabsProps.codegen';
export type { TagGroupProps, TTagGroup } from './TagGroupProps.codegen';
export type { RemovableTagProps as TagProps, TRemovableTag as TTag } from './TagProps.codegen';
export type { TextAreaProps, TTextArea } from './TextAreaProps.codegen';
export type { TextfieldProps, TTextfield } from './TextfieldProps.codegen';
export type { TileProps, TTile } from './TileProps.codegen';
export type { TimePickerProps, TTimePicker } from './TimePickerProps.codegen';
export type { ToggleProps, TToggle } from './ToggleProps.codegen';
export type { TooltipProps, TTooltip } from './TooltipProps.codegen';
export type { ValidMessageProps, TValidMessage } from './ValidMessageProps.codegen';
export type { PopupProps, TPopup } from './PopupProps.codegen';
export type { AdfRendererProps, TAdfRenderer } from './AdfRendererProps.codegen';
export type { BannerProps, TBanner } from './BannerProps.codegen';
export type { BlanketProps, TBlanket } from './BlanketProps.codegen';
export type { BleedProps, TBleed } from './BleedProps.codegen';
export type { BreadcrumbsProps, TBreadcrumbs } from './BreadcrumbsProps.codegen';
export type { BreadcrumbsItemProps, TBreadcrumbsItem } from './BreadcrumbsItemProps.codegen';
export type { PaginationProps, TPagination } from './PaginationProps.codegen';
export type { SkeletonProps, TSkeleton } from './SkeletonProps.codegen';
export type { FilePickerProps, TFilePicker } from './FilePickerProps.codegen';
export type { AtlassianTileProps, TAtlassianTile } from './AtlassianTileProps.codegen';

// Forge UI supports "strike" for `as`, as a migration path off <Strike>.
// Colour matches Box and Pressable: a colour token, or a light and dark hex pair.
// The generated ADS type only allows text colour tokens, so both are patched here.
import type { ColorValue } from './tokens.codegen';
import type { TextProps as OriginalTextProps } from './TextProps.codegen';
export type TextProps = Omit<OriginalTextProps, 'as' | 'color' | 'size'> & {
	as?: OriginalTextProps['as'] | 'strike';
	/**
	 * A color token, `inherit`, or a light and dark hex pair.
	 *
	 * Any text, background, or border color token is accepted. See
	 * [Design tokens](https://atlassian.design/components/tokens/all-tokens).
	 *
	 * A hex pair follows the product color mode:
	 * `{ light: '#FFCBD1', dark: '#8B0000' }`.
	 */
	color?: ColorValue | 'inherit';
	/**
	 * `small`, `medium`, `large`, or a CSS length such as `20px`.
	 *
	 * A custom size is clamped between 12px and 48px.
	 */
	size?: NonNullable<OriginalTextProps['size']> | (string & {});
};

/**
 * A typography component used to display body text.
 * It can also include inline components such as
 * [Badge](https://developer.atlassian.com/platform/forge/ui-kit/components/badge/) and
 * [Lozenge](https://developer.atlassian.com/platform/forge/ui-kit/components/lozenge/).
 */
export type TText<T> = (props: TextProps) => T;

export type { PressableProps, TPressable } from './PressableProps.codegen';
