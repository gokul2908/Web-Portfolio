// The 3D layer behind the whole portfolio: a fixed, transparent Canvas with the core, the particle field and
// (on `high`) a subtle bloom. Scroll and pointer are read from `window`; nothing here updates React state per frame.
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas, type RootState } from '@react-three/fiber';
import Core from './Core';
import Director from './Director';
import Particles from './Particles';
import { usePointerTarget } from './pointer';
import { createRig } from './rig';

type Quality = 'high' | 'low';

// Bloom (postprocessing) is only used on `high`, so `low` devices never download it.
const Effects = lazy(() => import('./Effects'));

const TIER: Record<Quality, { particles: number; detail: number }> = {
	high: { particles: 4000, detail: 48 },
	low: { particles: 1300, detail: 20 },
};

/** If anything in the 3D layer throws (shader compile, driver trouble), fall back to the static CSS backdrop. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	render() {
		return this.state.failed ? <div className="gk-backdrop" aria-hidden="true" /> : this.props.children;
	}
}

function World({ quality }: { quality: Quality }) {
	const rig = useMemo(createRig, []);
	const pointer = usePointerTarget();
	const tier = TIER[quality];
	return (
		<>
			<Director rig={rig} pointer={pointer} />
			<Particles rig={rig} count={tier.particles} />
			<Core rig={rig} detail={tier.detail} />
		</>
	);
}

export default function Scene({ quality }: { quality: Quality }) {
	const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden');
	const [contextLost, setContextLost] = useState(false);
	const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);

	useEffect(() => {
		const onVisibility = () => setVisible(document.visibilityState !== 'hidden');
		document.addEventListener('visibilitychange', onVisibility);
		return () => document.removeEventListener('visibilitychange', onVisibility);
	}, []);

	// On context loss, stop rendering until the browser restores it (three.js rebuilds its GPU state then).
	useEffect(() => {
		if (!canvas) return;
		const onLost = (event: Event) => {
			event.preventDefault();
			setContextLost(true);
		};
		const onRestored = () => setContextLost(false);
		canvas.addEventListener('webglcontextlost', onLost);
		canvas.addEventListener('webglcontextrestored', onRestored);
		return () => {
			canvas.removeEventListener('webglcontextlost', onLost);
			canvas.removeEventListener('webglcontextrestored', onRestored);
		};
	}, [canvas]);

	const onCreated = useCallback((state: RootState) => setCanvas(state.gl.domElement), []);

	const high = quality === 'high';
	return (
		<SceneBoundary>
			<Canvas
				className="gk-canvas"
				aria-hidden="true"
				style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
				dpr={high ? [1, 1.75] : 1}
				frameloop={visible && !contextLost ? 'always' : 'never'}
				camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 80 }}
				// `high` anti-aliases in the composer (multisampling), so the default framebuffer skips MSAA there.
				gl={{ antialias: !high, alpha: true, powerPreference: 'high-performance' }}
				// No tone mapping, so the colours match the CSS tokens on both tiers.
				flat
				onCreated={onCreated}
			>
				<World quality={quality} />
				{high && (
					<Suspense fallback={null}>
						<Effects />
					</Suspense>
				)}
			</Canvas>
		</SceneBoundary>
	);
}
