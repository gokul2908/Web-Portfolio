import { createContext, useContext } from 'react';

export interface PortfolioActionsValue {
	/** Opens the Resume modal. */
	openResume: () => void;
	/** Opens the Video Background Effect modal (asks for the camera). */
	openVideoEffect: () => void;
}

/** Provided by the shell (`../index.tsx`). Sections call `usePortfolioActions()`. */
export const PortfolioActions = createContext<PortfolioActionsValue | null>(null);

export function usePortfolioActions(): PortfolioActionsValue {
	const value = useContext(PortfolioActions);
	if (!value) throw new Error('usePortfolioActions must be used inside the portfolio shell');
	return value;
}
