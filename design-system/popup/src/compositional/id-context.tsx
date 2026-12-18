import { type Context, createContext } from 'react';

export const IdContext: Context<string | undefined> = createContext<string | undefined>(undefined);
