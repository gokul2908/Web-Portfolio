// Shared, mutable per-frame state of the scene. Written by the Director, read by the Core and the Particles
// inside `useFrame`. Never React state.

/** Token colours as sRGB hex (THREE.Color converts them to linear on construction). */
export const PALETTE = {
	/** --gk-violet: oklch(0.66 0.24 292) */
	violet: '#a06bff',
	/** --gk-cyan: oklch(0.82 0.14 205) */
	cyan: '#4fd8eb',
	/** --gk-warm: oklch(0.8 0.15 60) */
	warm: '#f6a55c',
	/** --gk-text-dim: oklch(0.72 0.03 270), used for the dim particles */
	dim: '#a5a8c4',
	/** Deep interior of the core, a touch above --gk-bg (#0b0d1a). */
	deep: '#120f2e',
} as const;

export interface Rig {
	/** Scene clock in seconds, advanced with a clamped delta so a paused tab resumes without a jump. */
	time: number;
	ready: boolean;
	pointerX: number;
	pointerY: number;
	coreX: number;
	coreY: number;
	coreZ: number;
	/** World radius of the core. */
	coreRadius: number;
	brightness: number;
	camX: number;
	camY: number;
	camZ: number;
	field: number;
	travel: number;
}

export function createRig(): Rig {
	return {
		time: 0,
		ready: false,
		pointerX: 0,
		pointerY: 0,
		coreX: 0,
		coreY: 0,
		coreZ: 0,
		coreRadius: 0,
		brightness: 0,
		camX: 0,
		camY: 0,
		camZ: 6,
		field: 0,
		travel: 0,
	};
}
