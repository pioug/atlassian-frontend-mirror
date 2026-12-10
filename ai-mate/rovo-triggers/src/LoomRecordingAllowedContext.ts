import { createContext, type Context } from 'react';

// A surface can opt out for its whole subtree, including nested chats and their replies.
export const LoomRecordingAllowedContext: Context<boolean> = createContext(true);
