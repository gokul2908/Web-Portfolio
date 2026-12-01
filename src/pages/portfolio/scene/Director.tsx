// Reads scroll, pointer and viewport every frame, samples the keyframe table and damps the rig toward it.
// Also moves the camera. Renders nothing.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera } from 'three';
import { scrollState } from '../lib/scroll';
import { createKeyframe, portraitWeight, readStage, sampleKeyframes, travelFor } from './choreography';
import type { PointerTarget } from './pointer';
import type { Rig } from './rig';

const { damp, degToRad } = MathUtils;

/** Damping rates (1/s). Higher follows faster. */
const LAMBDA = { pointer: 3.5, position: 2.2, size: 2.2, brightness: 1.8, camera: 2, field: 1.5, travel: 1.6 };
/** Camera parallax at full pointer deflection, world units. */
const PARALLAX = { x: 0.35, y: 0.22 };
/** Slow constant drift of the particle field toward the camera, world units per second. */
const IDLE_DRIFT = 0.12;

export default function Director({ rig, pointer }: { rig: Rig; pointer: PointerTarget }) {
	const pose = useMemo(createKeyframe, []);
	// The stage needs getBoundingClientRect; only re-read it when the scroll or viewport changed (or every
	// 30 frames, in case the layout shifted under a still page).
	const cache = useRef({ y: Number.NaN, vh: Number.NaN, frames: 0, stage: 0 });
	const idle = useRef(0);
	// Reused every frame so the loop allocates nothing.
	const targetRef = useRef({ x: 0, y: 0, z: 0, radius: 0 });

	useFrame((state, rawDelta) => {
		const dt = Math.min(rawDelta, 0.1);
		rig.time += dt;

		const c = cache.current;
		c.frames += 1;
		if (c.y !== scrollState.y || c.vh !== scrollState.vh || c.frames >= 30) {
			c.y = scrollState.y;
			c.vh = scrollState.vh;
			c.frames = 0;
			c.stage = readStage();
		}

		const { width, height } = state.size;
		const aspect = height > 0 ? width / height : 1;
		sampleKeyframes(c.stage, portraitWeight(aspect), pose);

		// Convert the view-relative pose to world units at the core's depth.
		const camera = state.camera;
		const fov = camera instanceof PerspectiveCamera ? camera.fov : 45;
		const distance = Math.max(0.5, pose.camera.z - pose.core.z);
		const halfH = distance * Math.tan(degToRad(fov) / 2);
		const halfW = halfH * aspect;
		const target = targetRef.current;
		target.x = pose.camera.x + pose.core.x * halfW;
		target.y = pose.camera.y + pose.core.y * halfH;
		target.z = pose.core.z;
		target.radius = Math.min(pose.core.sizeH * halfH, pose.core.sizeW * halfW);
		const travel = travelFor(c.stage, scrollState.progress);

		if (!rig.ready) {
			// First frame: place everything, then let the core grow and brighten in.
			rig.coreX = target.x;
			rig.coreY = target.y;
			rig.coreZ = target.z;
			rig.coreRadius = target.radius * 0.55;
			rig.brightness = 0;
			rig.camX = pose.camera.x;
			rig.camY = pose.camera.y;
			rig.camZ = pose.camera.z;
			rig.field = 0;
			rig.travel = travel;
			rig.ready = true;
		}

		rig.pointerX = damp(rig.pointerX, pointer.x, LAMBDA.pointer, dt);
		rig.pointerY = damp(rig.pointerY, pointer.y, LAMBDA.pointer, dt);
		rig.coreX = damp(rig.coreX, target.x, LAMBDA.position, dt);
		rig.coreY = damp(rig.coreY, target.y, LAMBDA.position, dt);
		rig.coreZ = damp(rig.coreZ, target.z, LAMBDA.position, dt);
		rig.coreRadius = damp(rig.coreRadius, target.radius, LAMBDA.size, dt);
		rig.brightness = damp(rig.brightness, pose.core.brightness, LAMBDA.brightness, dt);
		rig.camX = damp(rig.camX, pose.camera.x, LAMBDA.camera, dt);
		rig.camY = damp(rig.camY, pose.camera.y, LAMBDA.camera, dt);
		rig.camZ = damp(rig.camZ, pose.camera.z, LAMBDA.camera, dt);
		rig.field = damp(rig.field, pose.field, LAMBDA.field, dt);
		idle.current += dt * IDLE_DRIFT;
		rig.travel = damp(rig.travel, travel + idle.current, LAMBDA.travel, dt);

		// Translation-only parallax: the camera never rotates, so near particles slide more than far ones.
		camera.position.set(
			rig.camX + rig.pointerX * PARALLAX.x,
			rig.camY + rig.pointerY * PARALLAX.y,
			rig.camZ,
		);
	});

	return null;
}
