// The glowing core: a noise-distorted iridescent icosphere, a counter-rotating wireframe shell, three faint
// tilted orbit rings and a bright bead travelling on one of them. Built at unit radius and scaled by the rig.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
	AdditiveBlending,
	Color,
	EdgesGeometry,
	IcosahedronGeometry,
	LineBasicMaterial,
	MeshBasicMaterial,
	ShaderMaterial,
	SphereGeometry,
	TorusGeometry,
	type Group,
	type LineSegments,
	type Mesh,
} from 'three';
import { coreFragment, coreVertex } from './shaders';
import { PALETTE, type Rig } from './rig';

/** Ring radii (relative to the core's radius), tilts (radians) and base opacities. */
const RINGS = [
	{ radius: 1.42, tilt: [1.2, 0.25, 0], opacity: 0.32, color: PALETTE.cyan },
	{ radius: 1.62, tilt: [1.45, -0.55, 0.3], opacity: 0.22, color: PALETTE.violet },
	{ radius: 1.84, tilt: [0.95, 0.7, -0.2], opacity: 0.16, color: PALETTE.cyan },
] as const;
/** Which ring carries the bead. */
const BEAD_RING = 1;
const SHELL_RADIUS = 1.3;
const SHELL_OPACITY = 0.16;
/** How far the core leans toward the pointer (radians) and shifts toward it (fraction of its radius). */
const LEAN = { x: 0.28, y: 0.38, shift: 0.08 };

export default function Core({ rig, detail }: { rig: Rig; detail: number }) {
	const group = useRef<Group>(null);
	const blob = useRef<Mesh>(null);
	const shell = useRef<LineSegments>(null);
	const rings = useRef<Group>(null);
	const bead = useRef<Group>(null);

	const res = useMemo(() => {
		const blobUniforms = {
			uTime: { value: 0 },
			uAmp: { value: 0.13 },
			uFreq: { value: 1.1 },
			uBrightness: { value: 0 },
			uViolet: { value: new Color(PALETTE.violet) },
			uCyan: { value: new Color(PALETTE.cyan) },
			uDeep: { value: new Color(PALETTE.deep) },
		};
		const blobGeometry = new IcosahedronGeometry(1, detail);
		const blobMaterial = new ShaderMaterial({
			uniforms: blobUniforms,
			vertexShader: coreVertex,
			fragmentShader: coreFragment,
		});

		const shellSource = new IcosahedronGeometry(SHELL_RADIUS, 1);
		const shellGeometry = new EdgesGeometry(shellSource);
		shellSource.dispose();
		const shellMaterial = new LineBasicMaterial({
			color: new Color(PALETTE.violet).lerp(new Color(PALETTE.cyan), 0.35),
			transparent: true,
			opacity: 0,
			blending: AdditiveBlending,
			depthWrite: false,
		});

		const ringParts = RINGS.map((ring) => ({
			geometry: new TorusGeometry(ring.radius, 0.006, 6, 256),
			material: new MeshBasicMaterial({
				color: ring.color,
				transparent: true,
				opacity: 0,
				blending: AdditiveBlending,
				depthWrite: false,
			}),
		}));

		// The bead is bright on its own (values above 1 also feed the bloom on `high`).
		const beadGeometry = new SphereGeometry(0.035, 16, 12);
		const beadBase = new Color(PALETTE.cyan);
		const beadMaterial = new MeshBasicMaterial({ color: beadBase.clone().multiplyScalar(2.4) });
		const haloGeometry = new SphereGeometry(0.09, 16, 12);
		const haloMaterial = new MeshBasicMaterial({
			color: PALETTE.cyan,
			transparent: true,
			opacity: 0,
			blending: AdditiveBlending,
			depthWrite: false,
		});

		return {
			blobUniforms,
			blobGeometry,
			blobMaterial,
			shellGeometry,
			shellMaterial,
			ringParts,
			beadGeometry,
			beadBase,
			beadMaterial,
			haloGeometry,
			haloMaterial,
		};
	}, [detail]);

	useEffect(
		() => () => {
			res.blobGeometry.dispose();
			res.blobMaterial.dispose();
			res.shellGeometry.dispose();
			res.shellMaterial.dispose();
			for (const part of res.ringParts) {
				part.geometry.dispose();
				part.material.dispose();
			}
			res.beadGeometry.dispose();
			res.beadMaterial.dispose();
			res.haloGeometry.dispose();
			res.haloMaterial.dispose();
		},
		[res],
	);

	useFrame(() => {
		const g = group.current;
		if (!g || !rig.ready) return;
		const t = rig.time;
		const r = rig.coreRadius;
		const b = rig.brightness;

		g.position.set(
			rig.coreX + rig.pointerX * LEAN.shift * r,
			rig.coreY + rig.pointerY * LEAN.shift * r,
			rig.coreZ,
		);
		g.scale.setScalar(Math.max(r, 0.0001));
		g.rotation.set(-rig.pointerY * LEAN.x, rig.pointerX * LEAN.y, 0);

		res.blobUniforms.uTime.value = t;
		res.blobUniforms.uBrightness.value = b;
		if (blob.current) blob.current.rotation.set(t * 0.02, t * 0.06, 0);

		if (shell.current) shell.current.rotation.set(-t * 0.03, -t * 0.09, t * 0.015);
		res.shellMaterial.opacity = SHELL_OPACITY * b;

		if (rings.current) rings.current.rotation.set(0, t * 0.05, t * 0.02);
		res.ringParts.forEach((part, i) => {
			part.material.opacity = Math.min(1, RINGS[i].opacity * b);
		});
		if (bead.current) {
			const angle = t * 0.55;
			const radius = RINGS[BEAD_RING].radius;
			bead.current.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
		}
		res.haloMaterial.opacity = Math.min(1, 0.22 * b);
		res.beadMaterial.color.copy(res.beadBase).multiplyScalar(2.4 * Math.min(1.2, b));
	});

	return (
		<group ref={group}>
			<mesh ref={blob} geometry={res.blobGeometry} material={res.blobMaterial} frustumCulled={false} />
			<lineSegments ref={shell} geometry={res.shellGeometry} material={res.shellMaterial} />
			<group ref={rings}>
				{res.ringParts.map((part, i) => {
					const [x, y, z] = RINGS[i].tilt;
					return (
						<group key={i} rotation={[x, y, z]}>
							<mesh geometry={part.geometry} material={part.material} />
							{i === BEAD_RING && (
								<group ref={bead}>
									<mesh geometry={res.beadGeometry} material={res.beadMaterial} />
									<mesh geometry={res.haloGeometry} material={res.haloMaterial} />
								</group>
							)}
						</group>
					);
				})}
			</group>
		</group>
	);
}
