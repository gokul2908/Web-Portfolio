// The portfolio shell at `/`. Composes the sections, the 3D layer and the two lazy modals.
// Task builders replace the files under sections/, scene/ and components/; this file stays as it is.
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import './tokens.css';
import { meta, person } from './content';
import { PortfolioActions, type PortfolioActionsValue } from './lib/actions';
import ErrorBoundary from './lib/ErrorBoundary';
import { useQuality } from './lib/quality';
import { useScrollSync } from './lib/scroll';
import Nav from './sections/Nav';
import Intro from './sections/Intro';
import Showcases from './sections/Showcases';
import About from './sections/About';
import Skills from './sections/Skills';
import Contact from './sections/Contact';

const Scene = lazy(() => import('./scene/Scene'));
const loadResumeModal = () => import('../../components/resumeModal');
const loadVideoBGEffectModal = () =>
	import('../../components/videobgeffectmodal').then((m) => ({ default: m.VideoBGEffectModal }));
// A lazy component that failed to load keeps failing, so a failed modal gets a fresh one and the next click retries.
let ResumeModal = lazy(loadResumeModal);
let VideoBGEffectModal = lazy(loadVideoBGEffectModal);

const backdrop = <div className="gk-backdrop" aria-hidden="true" />;

export default function Portfolio(): ReactElement {
	useScrollSync();
	const quality = useQuality();

	// The Resume modal stays mounted after its first open so its close transition can play.
	const [resumeLoaded, setResumeLoaded] = useState(false);
	const [resumeOpen, setResumeOpen] = useState(false);
	// The video modal is mounted only while open: unmounting runs its cleanup, which stops the camera (and cancels a
	// start that is still loading the model or waiting for camera permission).
	const [videoOpen, setVideoOpen] = useState(false);

	const openResume = useCallback(() => {
		setResumeLoaded(true);
		setResumeOpen(true);
	}, []);
	const openVideoEffect = useCallback(() => setVideoOpen(true), []);
	const onResumeError = useCallback(() => {
		ResumeModal = lazy(loadResumeModal);
		setResumeOpen(false);
		setResumeLoaded(false);
	}, []);
	const onVideoError = useCallback(() => {
		VideoBGEffectModal = lazy(loadVideoBGEffectModal);
		setVideoOpen(false);
	}, []);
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
					<ErrorBoundary fallback={backdrop}>
						<Suspense fallback={backdrop}>
							<Scene quality={quality} />
						</Suspense>
					</ErrorBoundary>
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
				<ErrorBoundary fallback={null} onError={onResumeError}>
					<Suspense fallback={null}>
						<ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} resumeUrl={person.resumeUrl} />
					</Suspense>
				</ErrorBoundary>
			)}
			{videoOpen && (
				<ErrorBoundary fallback={null} onError={onVideoError}>
					<Suspense fallback={null}>
						<VideoBGEffectModal open={videoOpen} setOpen={setVideoOpen} />
					</Suspense>
				</ErrorBoundary>
			)}
		</PortfolioActions.Provider>
	);
}
