// The particle field: one Points object with a small shader. Mostly dim lavender points, a few bright cyan and
// warm ones, spread through a deep volume that streams toward the camera as the page scrolls.
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector2 } from 'three';
import { particlesFragment, particlesVertex } from './shaders';
import { PALETTE, type Rig } from './rig';

/** The volume the points live in (world units). z wraps, so the far end feeds the near end. */
const VOLUME = { x: 18, y: 11, zMin: -34, zMax: 8 };
/** Point size at 1 world unit of depth, in CSS pixels per unit of `aSize`. */
const SIZE_SCALE = 24;

/** Small deterministic PRNG so the field is the same on every load. */
function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function buildGeometry(count: number): BufferGeometry {
	const random = mulberry32(2908);
	const positions = new Float32Array(count * 3);
	const colors = new Float32Array(count * 3);
	const sizes = new Float32Array(count);
	const seeds = new Float32Array(count);
	const dim = new Color(PALETTE.dim);
	const violet = new Color(PALETTE.violet);
	const cyan = new Color(PALETTE.cyan);
	const warm = new Color(PALETTE.warm);
	const c = new Color();

	for (let i = 0; i < count; i++) {
		positions[i * 3] = (random() * 2 - 1) * VOLUME.x;
		positions[i * 3 + 1] = (random() * 2 - 1) * VOLUME.y;
		positions[i * 3 + 2] = VOLUME.zMin + random() * (VOLUME.zMax - VOLUME.zMin);
		const kind = random();
		if (kind < 0.07) {
			c.copy(cyan).multiplyScalar(1.7);
			sizes[i] = 2.2 + random();
		} else if (kind < 0.095) {
			c.copy(warm).multiplyScalar(1.5);
			sizes[i] = 2 + random();
		} else if (kind < 0.25) {
			c.copy(violet).multiplyScalar(0.9);
			sizes[i] = 0.8 + random() * 0.9;
		} else {
			c.copy(dim).multiplyScalar(0.55);
			sizes[i] = 0.6 + random();
		}
		colors[i * 3] = c.r;
		colors[i * 3 + 1] = c.g;
		colors[i * 3 + 2] = c.b;
		seeds[i] = random();
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(positions, 3));
	geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
	geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
	geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
	return geometry;
}

export default function Particles({ rig, count }: { rig: Rig; count: number }) {
	const res = useMemo(() => {
		const uniforms = {
			uTime: { value: 0 },
			uTravel: { value: 0 },
			uPixelRatio: { value: 1 },
			uSizeScale: { value: SIZE_SCALE },
			uFade: { value: 0 },
			uZRange: { value: new Vector2(VOLUME.zMin, VOLUME.zMax - VOLUME.zMin) },
		};
		const geometry = buildGeometry(count);
		const material = new ShaderMaterial({
			uniforms,
			vertexShader: particlesVertex,
			fragmentShader: particlesFragment,
			transparent: true,
			depthWrite: false,
			blending: AdditiveBlending,
		});
		return { uniforms, geometry, material };
	}, [count]);

	useEffect(
		() => () => {
			res.geometry.dispose();
			res.material.dispose();
		},
		[res],
	);

	useFrame((state) => {
		const u = res.uniforms;
		u.uTime.value = rig.time;
		u.uTravel.value = rig.travel;
		u.uFade.value = rig.field;
		u.uPixelRatio.value = state.viewport.dpr;
	});

	// The shader moves the points, so the geometry's bounding sphere is meaningless: never cull.
	return <points geometry={res.geometry} material={res.material} frustumCulled={false} />;
}
