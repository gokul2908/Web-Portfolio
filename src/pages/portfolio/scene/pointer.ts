import { useEffect, useMemo } from 'react';

export interface PointerTarget {
	/** -1 (left) to 1 (right). */
	x: number;
	/** -1 (bottom) to 1 (top). */
	y: number;
}

/**
 * The raw pointer position over the window, normalised to -1..1. The canvas has `pointer-events: none`, so this
 * listens on `window`. Returns a mutable object (no React state); the scene damps it inside `useFrame`.
 */
export function usePointerTarget(): PointerTarget {
	const target = useMemo<PointerTarget>(() => ({ x: 0, y: 0 }), []);

	useEffect(() => {
		const onMove = (event: PointerEvent) => {
			const w = window.innerWidth || 1;
			const h = window.innerHeight || 1;
			target.x = Math.max(-1, Math.min(1, (event.clientX / w) * 2 - 1));
			target.y = Math.max(-1, Math.min(1, 1 - (event.clientY / h) * 2));
		};
		const onLeave = () => {
			target.x = 0;
			target.y = 0;
		};
		const root = document.documentElement;
		window.addEventListener('pointermove', onMove, { passive: true });
		root.addEventListener('pointerleave', onLeave);
		window.addEventListener('blur', onLeave);
		return () => {
			window.removeEventListener('pointermove', onMove);
			root.removeEventListener('pointerleave', onLeave);
			window.removeEventListener('blur', onLeave);
		};
	}, [target]);

	return target;
}
