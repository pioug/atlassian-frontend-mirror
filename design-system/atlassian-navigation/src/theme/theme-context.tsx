import { type Context, createContext } from 'react';

import { defaultTheme } from './themes';
import type { NavigationTheme } from './types';

export const ThemeContext: Context<NavigationTheme> = createContext(defaultTheme);
