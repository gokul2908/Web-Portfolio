// The portfolio shell at `/`. Composes the sections, the 3D layer and the two lazy modals.
// Task builders replace the files under sections/, scene/ and components/; this file stays as it is.
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import './tokens.css';
import { meta, person } from './content';
import { PortfolioActions, type PortfolioActionsValue } from './lib/actions';
import { useQuality } from './lib/quality';
import { useScrollSync } from './lib/scroll';
import Nav from './sections/Nav';
import Intro from './sections/Intro';
import Showcases from './sections/Showcases';
import About from './sections/About';
import Skills from './sections/Skills';
import Contact from './sections/Contact';

const Scene = lazy(() => import('./scene/Scene'));
const ResumeModal = lazy(() => import('../../components/resumeModal'));
const VideoBGEffectModal = lazy(() =>
	import('../../components/videobgeffectmodal').then((m) => ({ default: m.VideoBGEffectModal })),
);

const backdrop = <div className="gk-backdrop" aria-hidden="true" />;

export default function Portfolio(): ReactElement {
	useScrollSync();
	const quality = useQuality();

	// The Resume modal stays mounted after its first open so its close transition can play.
	const [resumeLoaded, setResumeLoaded] = useState(false);
	const [resumeOpen, setResumeOpen] = useState(false);
	// The video modal grabs the webcam while mounted, so it is mounted only while open.
	const [videoOpen, setVideoOpen] = useState(false);

	const openResume = useCallback(() => {
		setResumeLoaded(true);
		setResumeOpen(true);
	}, []);
	const openVideoEffect = useCallback(() => setVideoOpen(true), []);
	const actions = useMemo<PortfolioActionsValue>(
		() => ({ openResume, openVideoEffect }),
		[openResume, openVideoEffect],
	);

	useEffect(() => {
		const previousTitle = document.title;
		document.title = meta.title;
		const root = document.documentElement;
		root.classList.add('gk-root');
		return () => {
			root.classList.remove('gk-root');
			document.title = previousTitle;
		};
	}, []);

	return (
		<PortfolioActions.Provider value={actions}>
			<div className="gk">
				{quality === 'static' ? (
					backdrop
				) : (
					<Suspense fallback={backdrop}>
						<Scene quality={quality} />
					</Suspense>
				)}
				<div className="gk-content">
					<Nav />
					<main>
						<Intro />
						<Showcases />
						<About />
						<Skills />
						<Contact />
					</main>
				</div>
			</div>
			{resumeLoaded && (
				<Suspense fallback={null}>
					<ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} resumeUrl={person.resumeUrl} />
				</Suspense>
			)}
			{videoOpen && (
				<Suspense fallback={null}>
					<VideoBGEffectModal open={videoOpen} setOpen={setVideoOpen} />
				</Suspense>
			)}
		</PortfolioActions.Provider>
	);
}
