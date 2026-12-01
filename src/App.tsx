import './App.css';

import {
	createBrowserRouter,
	Navigate,
	Outlet,
	RouterProvider,
	useLocation,
	useNavigationType,
	useParams,
} from 'react-router-dom';
import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import Portfolio from './pages/portfolio';
import user from './user_details';

// Lazy, so `/` does not ship the old page (MUI, its modals, the GitHub repo fetch) in its first chunk.
const Homepage = lazy(() => import('./pages/homepage'));
// Lazy too: Tic-Tac-Toe pulls in all of three.js and the Typing Trainer is large; neither is needed to paint `/`.
const TicTacToe3D = lazy(() => import('./pages/tictaktoe3d'));
const TypingTrainer = lazy(() => import('./pages/typing'));

// `/:name` keeps the old Homepage only for the other people in user_details.ts. Gokul's own page is now `/`,
// and an unknown name goes there too. The name matches in any case; Homepage compares it as given against the
// lower-cased record, so a mixed-case name is first redirected to its lower-case path.
function LegacyHomepage() {
	const { name = '' } = useParams();
	const lower = name.toLowerCase();
	const known = lower !== 'gokul' && user.some((e: { name?: string }) => e.name?.toLowerCase() === lower);
	if (!known) return <Navigate to="/" replace />;
	if (name !== lower) return <Navigate to={`/${lower}`} replace />;
	return (
		<Suspense fallback={null}>
			<Homepage />
		</Suspense>
	);
}

/** Last scroll position of each history entry, by location key. */
const savedScroll: Record<string, number> = {};

// A route opens at the top (or at its #hash) and Back/Forward return to where the reader was. Only a change of page
// does anything: in-page #hash links are left to the browser. (<ScrollRestoration /> cannot be used: the browser's
// own #hash entries all share the key "default", so it restores the old position and cancels the hash scroll.)
function Root() {
	const location = useLocation();
	const navigationType = useNavigationType();
	const keyRef = useRef(location.key);
	const pathRef = useRef(location.pathname);

	useEffect(() => {
		const save = () => {
			savedScroll[keyRef.current] = window.scrollY;
		};
		window.addEventListener('scroll', save, { passive: true });
		return () => window.removeEventListener('scroll', save);
	}, []);

	useLayoutEffect(() => {
		keyRef.current = location.key;
		if (pathRef.current === location.pathname) return;
		pathRef.current = location.pathname;
		if (navigationType === 'POP') {
			window.scrollTo({ top: savedScroll[location.key] ?? 0, behavior: 'instant' });
			return;
		}
		const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
		if (target) target.scrollIntoView({ behavior: 'instant' });
		else window.scrollTo({ top: 0, behavior: 'instant' });
	}, [location, navigationType]);

	return <Outlet />;
}

const routes = [
	{
		path: '/',
		element: <Portfolio />,
	},
	{
		path: '/gokul',
		element: <Navigate to="/" replace />,
	},
	{
		path: '/tictactoe',
		element: (
			<Suspense fallback={null}>
				<TicTacToe3D />
			</Suspense>
		),
	},
	{
		path: '/typing',
		element: (
			<Suspense fallback={null}>
				<TypingTrainer />
			</Suspense>
		),
	},
	{
		path: '/:name',
		element: <LegacyHomepage />,
	},
];

const router = createBrowserRouter([{ element: <Root />, children: routes }]);

function App() {
	return (
		<React.StrictMode>
			<RouterProvider router={router} />
		</React.StrictMode>
	);
}

export default App;
