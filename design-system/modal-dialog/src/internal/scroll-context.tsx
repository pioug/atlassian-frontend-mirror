import { type Context, createContext } from 'react';

/**
 * What scrolls when the content of a modal is too tall: the viewport (`true`) or the body of the
 * modal (`false`). `ModalBody` reads it. `null`: there is no modal.
 *
 * `ModalDialog` provides it. A modal that is not a `ModalDialog` provides it, and `ModalContext`,
 * so that the parts of a modal work inside it.
 */
export const ScrollContext: Context<boolean | null> = createContext<boolean | null>(null);
