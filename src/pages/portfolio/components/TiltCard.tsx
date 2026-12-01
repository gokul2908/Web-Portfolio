// A card that tilts in 3D toward the pointer, with a glare and a gradient edge that follow it.
//
// The pointer position is written to CSS custom properties (`--gk-tilt-x`, `--gk-tilt-y`, 0 to 1) in a
// requestAnimationFrame-throttled handler; CSS turns them into rotation, glare and edge glow. No React state
// changes while the pointer moves.
//
// Depth: give a direct child of the card the class `gk-tilt-layer` and set `--gk-tilt-z` (default 20px) to lift
// it while the card is active. Layers must stay direct children of the card and are not hit-testable
// (`pointer-events: none`) unless the card opts a layer back in, so a stretched link or button underneath keeps
// receiving clicks.
//
// Tilt is off for coarse pointers and for `prefers-reduced-motion: reduce`; the card then stays flat and only
// its edge brightens on hover and focus.
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import './tiltCard.css';

const NO_TILT_QUERY = '(pointer: coarse), (prefers-reduced-motion: reduce)';
/** Matches the spring return transition in tiltCard.css. */
const RETURN_MS = 750;

interface TiltCardProps {
	children: ReactNode;
	/** Extra classes for the card surface (the element that tilts). */
	className?: string;
	/** Largest rotation in degrees at the card's edges. */
	maxTilt?: number;
}

export default function TiltCard({ children, className, maxTilt = 8 }: TiltCardProps) {
	const rootRef = useRef<HTMLDivElement>(null);
	const enabled = useRef(false);
	const frame = useRef(0);
	const returnTimer = useRef(0);
	const pointer = useRef({ x: 0, y: 0 });

	useEffect(() => {
		const root = rootRef.current;
		const query = window.matchMedia(NO_TILT_QUERY);
		const sync = () => {
			enabled.current = !query.matches;
			if (!enabled.current && root) root.classList.remove('is-tilting', 'is-returning');
		};
		sync();
		query.addEventListener('change', sync);
		return () => {
			query.removeEventListener('change', sync);
			cancelAnimationFrame(frame.current);
			window.clearTimeout(returnTimer.current);
		};
	}, []);

	const apply = () => {
		frame.current = 0;
		const root = rootRef.current;
		if (!root) return;
		// The root is not transformed, so its box is stable while the card inside it rotates.
		const rect = root.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const x = Math.min(1, Math.max(0, (pointer.current.x - rect.left) / rect.width));
		const y = Math.min(1, Math.max(0, (pointer.current.y - rect.top) / rect.height));
		root.style.setProperty('--gk-tilt-x', x.toFixed(3));
		root.style.setProperty('--gk-tilt-y', y.toFixed(3));
	};

	const track = (event: PointerEvent<HTMLDivElement>) => {
		const root = rootRef.current;
		if (!root || !enabled.current || event.pointerType === 'touch') return;
		if (!root.classList.contains('is-tilting') || root.classList.contains('is-returning')) {
			window.clearTimeout(returnTimer.current);
			root.classList.remove('is-returning');
			root.classList.add('is-tilting');
		}
		pointer.current.x = event.clientX;
		pointer.current.y = event.clientY;
		if (!frame.current) frame.current = requestAnimationFrame(apply);
	};

	const release = () => {
		const root = rootRef.current;
		cancelAnimationFrame(frame.current);
		frame.current = 0;
		if (!root || !root.classList.contains('is-tilting')) return;
		root.classList.add('is-returning');
		window.clearTimeout(returnTimer.current);
		// After the spring settles, drop the classes so the card has no transform at rest.
		returnTimer.current = window.setTimeout(() => root.classList.remove('is-tilting', 'is-returning'), RETURN_MS);
	};

	return (
		<div
			ref={rootRef}
			className="gk-tilt"
			style={{ '--gk-tilt-max': `${maxTilt}deg` } as CSSProperties}
			onPointerEnter={track}
			onPointerMove={track}
			onPointerLeave={release}
			onPointerCancel={release}
		>
			<div className={className ? `gk-tilt__card ${className}` : 'gk-tilt__card'}>
				<span className="gk-tilt__edge" aria-hidden="true" />
				<span className="gk-tilt__glare" aria-hidden="true" />
				{children}
			</div>
		</div>
	);
}
