// Scroll choreography for the 3D scene: one typed keyframe table, sampled every frame from the scroll position.
// Everything here is plain maths on numbers; the scene components read the result and damp toward it.
import { scrollState, sectionProgress } from '../lib/scroll';

export const SECTION_IDS = ['home', 'work', 'about', 'skills', 'contact'] as const;
export type SceneSectionId = (typeof SECTION_IDS)[number];

/**
 * One pose of the scene.
 * - `core.x` / `core.y`: where the core's centre sits on screen, as a fraction of the visible half-width /
 *   half-height at the core's depth (-1 = left/bottom edge, 0 = centre, 1 = right/top edge). Measured from the
 *   camera's base position, so it holds for any aspect ratio.
 * - `core.z`: world z of the core (the camera looks down -z and never passes z = 0).
 * - `core.sizeH` / `core.sizeW`: caps on the core's radius as a fraction of the visible half-height / half-width
 *   at its depth; the radius is the smaller of the two. Most wide poses only use `sizeH` (sizeW = 1); the wide
 *   Intro pose also caps by width so the core shrinks on squarer screens (1024x768) instead of reaching the name.
 *   Portrait poses are limited by width on phones and by `sizeH` on squarer screens (tablets in portrait). The core stays inside
 *   the frustum when |x| + radius/halfW <= 1 and |y| + radius/halfH <= 1.
 * - `core.brightness`: multiplier on the core's emission, shell and rings (1 = as designed).
 * - `camera`: world position of the camera before pointer parallax.
 * - `field`: brightness of the particle field.
 */
export interface Keyframe {
	core: { x: number; y: number; z: number; sizeH: number; sizeW: number; brightness: number };
	camera: { x: number; y: number; z: number };
	field: number;
}

/** Wide screens (aspect >= 1.25) and portrait screens (aspect <= 0.8); in between the two are blended. */
export const KEYFRAMES: Record<SceneSectionId, { wide: Keyframe; portrait: Keyframe }> = {
	// Intro: right of the text, its rings clear of the one-line name (wide) / centred, high and small above the
	// text (portrait; intro.css pads the text block below the core's lower edge).
	home: {
		wide: {
			core: { x: 0.62, y: 0.02, z: 0, sizeH: 0.4, sizeW: 0.26, brightness: 1 },
			camera: { x: 0, y: 0, z: 6 },
			field: 0.85,
		},
		portrait: {
			core: { x: 0, y: 0.5, z: 0, sizeH: 0.28, sizeW: 0.48, brightness: 0.8 },
			camera: { x: 0, y: 0, z: 6 },
			field: 0.85,
		},
	},
	// Work: drifts left, shrinks and dims so the cards read clearly.
	work: {
		wide: {
			core: { x: -0.62, y: 0.12, z: -2, sizeH: 0.3, sizeW: 1, brightness: 0.55 },
			camera: { x: 0, y: 0, z: 6.5 },
			field: 0.72,
		},
		portrait: {
			core: { x: -0.3, y: 0.5, z: -2, sizeH: 0.22, sizeW: 0.42, brightness: 0.5 },
			camera: { x: 0, y: 0, z: 6.5 },
			field: 0.72,
		},
	},
	// About and Skills: the core recedes; the camera glides forward through the particle field.
	about: {
		wide: {
			core: { x: -0.45, y: 0.4, z: -6, sizeH: 0.2, sizeW: 1, brightness: 0.4 },
			camera: { x: 0, y: -0.4, z: 5 },
			field: 1,
		},
		portrait: {
			core: { x: 0, y: 0.55, z: -6, sizeH: 0.17, sizeW: 0.32, brightness: 0.4 },
			camera: { x: 0, y: -0.4, z: 5 },
			field: 1,
		},
	},
	skills: {
		wide: {
			core: { x: 0.55, y: -0.25, z: -7, sizeH: 0.18, sizeW: 1, brightness: 0.42 },
			camera: { x: 0, y: -0.6, z: 4.5 },
			field: 1,
		},
		portrait: {
			core: { x: 0.15, y: 0.5, z: -7, sizeH: 0.16, sizeW: 0.3, brightness: 0.42 },
			camera: { x: 0, y: -0.6, z: 4.5 },
			field: 1,
		},
	},
	// Contact: the core returns, centred and low, brighter, in the open space between the links and the footer.
	contact: {
		wide: {
			core: { x: 0, y: -0.42, z: 0, sizeH: 0.31, sizeW: 1, brightness: 1.3 },
			camera: { x: 0, y: 0, z: 6 },
			field: 0.8,
		},
		portrait: {
			core: { x: 0, y: -0.36, z: 0, sizeH: 0.24, sizeW: 0.48, brightness: 1.2 },
			camera: { x: 0, y: 0, z: 6 },
			field: 0.8,
		},
	},
};

/**
 * Where each pose is fully reached, in "stage" units: stage = index of the section the viewport centre is in
 * + how far the centre has passed through it (see `readStage`). At the top of the page the stage is about 0.5
 * (the centre is halfway down the Intro), so the Intro pose holds until 0.62. Skills holds until 3.55, and
 * Contact is reached at 4.05, just after the centre enters Contact; `readStage` pulls the stage there near the
 * bottom of the page, because a short last section may never hold the viewport centre.
 */
export const STOPS: ReadonlyArray<readonly [stage: number, id: SceneSectionId]> = [
	[0.62, 'home'],
	[1.2, 'work'],
	[1.75, 'work'],
	[2.4, 'about'],
	[3.3, 'skills'],
	[3.55, 'skills'],
	[4.05, 'contact'],
];

/** The aspect ratios between which the wide and portrait tables are blended. */
export const ASPECT_PORTRAIT = 0.8;
export const ASPECT_WIDE = 1.25;

/** Particle travel toward the camera (world units): a little over the whole page, most of it in About/Skills. */
export const TRAVEL_PER_PAGE = 6;
export const TRAVEL_GLIDE = 14;

function clamp01(v: number): number {
	return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smooth01(v: number): number {
	const t = clamp01(v);
	return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

/** 0 on wide screens, 1 on portrait screens, eased in between. */
export function portraitWeight(aspect: number): number {
	return smooth01((ASPECT_WIDE - aspect) / (ASPECT_WIDE - ASPECT_PORTRAIT));
}

export function createKeyframe(): Keyframe {
	return { core: { x: 0, y: 0, z: 0, sizeH: 0, sizeW: 0, brightness: 0 }, camera: { x: 0, y: 0, z: 0 }, field: 0 };
}

/** Writes lerp(a, b, t) into `out` (no allocation). */
function mixInto(out: Keyframe, a: Keyframe, b: Keyframe, t: number): Keyframe {
	out.core.x = lerp(a.core.x, b.core.x, t);
	out.core.y = lerp(a.core.y, b.core.y, t);
	out.core.z = lerp(a.core.z, b.core.z, t);
	out.core.sizeH = lerp(a.core.sizeH, b.core.sizeH, t);
	out.core.sizeW = lerp(a.core.sizeW, b.core.sizeW, t);
	out.core.brightness = lerp(a.core.brightness, b.core.brightness, t);
	out.camera.x = lerp(a.camera.x, b.camera.x, t);
	out.camera.y = lerp(a.camera.y, b.camera.y, t);
	out.camera.z = lerp(a.camera.z, b.camera.z, t);
	out.field = lerp(a.field, b.field, t);
	return out;
}

const scratchA = createKeyframe();
const scratchB = createKeyframe();

function poseAt(id: SceneSectionId, portrait: number, out: Keyframe): Keyframe {
	const k = KEYFRAMES[id];
	return mixInto(out, k.wide, k.portrait, portrait);
}

/** Samples the table at `stage` for a screen with the given portrait weight, writing into `out`. */
export function sampleKeyframes(stage: number, portrait: number, out: Keyframe): Keyframe {
	const first = STOPS[0];
	const last = STOPS[STOPS.length - 1];
	if (stage <= first[0]) return poseAt(first[1], portrait, out);
	if (stage >= last[0]) return poseAt(last[1], portrait, out);
	for (let i = 0; i < STOPS.length - 1; i++) {
		const [s0, id0] = STOPS[i];
		const [s1, id1] = STOPS[i + 1];
		if (stage <= s1) {
			const t = smooth01((stage - s0) / (s1 - s0));
			poseAt(id0, portrait, scratchA);
			poseAt(id1, portrait, scratchB);
			return mixInto(out, scratchA, scratchB, t);
		}
	}
	return poseAt(last[1], portrait, out);
}

/**
 * The scroll position as one number: the index of the section the viewport centre is in, plus how far the
 * centre has passed through it (0 to 1). Near the very bottom of the page it is pulled to the Contact stop,
 * since a short Contact section may never hold the viewport centre.
 */
export function readStage(): number {
	let stage = 0;
	for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
		const p = sectionProgress(SECTION_IDS[i]);
		if (p > 0) {
			stage = i + p;
			break;
		}
	}
	const contactStop = STOPS[STOPS.length - 1][0];
	if (stage < contactStop) stage = lerp(stage, contactStop, smooth01((scrollState.progress - 0.92) / 0.08));
	return stage;
}

/** How far the particle field has travelled toward the camera for this stage and page progress. */
export function travelFor(stage: number, progress: number): number {
	return progress * TRAVEL_PER_PAGE + smooth01((stage - 1.8) / 1.8) * TRAVEL_GLIDE;
}
