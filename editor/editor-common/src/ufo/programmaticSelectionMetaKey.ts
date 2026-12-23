/**
 * Transaction meta the editor sets on a selection it places itself, such as the initial caret on mount. UFO
 * hooks that treat a selection change as the user's first interaction leave these transactions alone.
 */
export const programmaticSelectionMetaKey = 'programmaticSelection';
