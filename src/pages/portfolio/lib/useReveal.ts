import { useEffect, useRef } from 'react';

/**
 * Returns a ref for an element with class `gk-reveal`. Adds `is-in` once, the first time 15% of it is visible.
 * Without IntersectionObserver the class is added at once, so content never stays hidden.
 */
export function useReveal<T extends HTMLElement>() {
	const ref = useRef<T>(null);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === 'undefined') {
			el.classList.add('is-in');
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-in');
						observer.disconnect();
					}
				}
			},
			{ threshold: 0.15 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return ref;
}
