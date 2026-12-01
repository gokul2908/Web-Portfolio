import { useEffect } from 'react';

/**
 * Shared scroll state, read by the 3D scene inside `useFrame` (no React state, no re-renders).
 * `progress` is 0 at the top of the page and 1 at the bottom; `y` is `window.scrollY`; `vh` is the viewport height.
 */
export const scrollState = { progress: 0, y: 0, vh: 0 };

function update(): void {
	const doc = document.documentElement;
	const vh = window.innerHeight;
	const max = Math.max(1, doc.scrollHeight - vh);
	scrollState.y = window.scrollY;
	scrollState.vh = vh;
	scrollState.progress = Math.min(1, Math.max(0, window.scrollY / max));
}

/** Installs the one passive scroll/resize listener that keeps `scrollState` current. Used once, by the shell. */
export function useScrollSync(): void {
	useEffect(() => {
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update, { passive: true });
		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	}, []);
}

/**
 * How far the viewport centre has passed through the section with this id: 0 when the centre is at or above the
 * section's top edge, 1 when it is at or below its bottom edge. Returns 0 if the section is not in the DOM.
 */
export function sectionProgress(id: string): number {
	const el = document.getElementById(id);
	if (!el) return 0;
	const rect = el.getBoundingClientRect();
	const centre = (scrollState.vh || window.innerHeight) / 2;
	if (rect.height <= 0) return 0;
	return Math.min(1, Math.max(0, (centre - rect.top) / rect.height));
}
