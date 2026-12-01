import { useEffect, useState } from 'react';

export type Quality = 'high' | 'low' | 'static';

let webGL2: boolean | undefined;

/** three r179 needs WebGL2. Probed once; the probe context is released straight away. */
function hasWebGL(): boolean {
	if (webGL2 !== undefined) return webGL2;
	try {
		const gl = document.createElement('canvas').getContext('webgl2');
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
		webGL2 = Boolean(gl);
	} catch {
		webGL2 = false;
	}
	return webGL2;
}

function matches(query: string): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Picks the render tier. Exported for tests and for code outside React. */
export function detectQuality(): Quality {
	if (typeof window === 'undefined') return 'static';
	if (matches('(prefers-reduced-motion: reduce)') || !hasWebGL()) return 'static';
	const cores = navigator.hardwareConcurrency;
	const fewCores = typeof cores === 'number' && cores > 0 && cores <= 4;
	if (matches('(pointer: coarse)') || window.innerWidth < 768 || fewCores) return 'low';
	return 'high';
}

/**
 * `'static'`: reduced motion or no WebGL2 (no Canvas at all). `'low'`: coarse pointer, narrow viewport or few cores.
 * `'high'`: everything else. The tier is final on the first render; it only changes later if the user toggles
 * reduced motion, so the Canvas is never mounted and then torn down on load.
 */
export function useQuality(): Quality {
	const [quality, setQuality] = useState<Quality>(detectQuality);

	useEffect(() => {
		if (typeof window.matchMedia !== 'function') return;
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const onChange = () => setQuality(detectQuality());
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	}, []);

	return quality;
}
