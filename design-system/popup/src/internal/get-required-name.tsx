/**
 * The accessible name of a popup that must have one: the title element, else the label, else
 * "Popup". For the roles that need a name (`useRoleProps`) and for the modal `Dialog`
 * (`UNSAFE_modal-below-sm`).
 */
export function getRequiredName({
	label,
	titleId,
}: {
	label: string | undefined;
	titleId: string | undefined;
}): { labelledBy: string } | { label: string } {
	if (titleId) {
		return { labelledBy: titleId };
	}
	return { label: label ?? 'Popup' };
}
