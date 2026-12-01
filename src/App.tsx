import './App.css';

import { createBrowserRouter, Navigate, RouterProvider, useParams } from 'react-router-dom';
import React, { lazy, Suspense } from 'react';
import Portfolio from './pages/portfolio';
import user from './user_details';

// Lazy, so `/` does not ship the old page (MUI, its modals, the GitHub repo fetch) in its first chunk.
const Homepage = lazy(() => import('./pages/homepage'));
// Lazy too: Tic-Tac-Toe pulls in all of three.js and the Typing Trainer is large; neither is needed to paint `/`.
const TicTacToe3D = lazy(() => import('./pages/tictaktoe3d'));
const TypingTrainer = lazy(() => import('./pages/typing'));

// `/:name` keeps the old Homepage only for the other people in user_details.ts. Gokul's own page is now `/`,
// and an unknown name goes there too. The match is the same one Homepage uses, so a name that passes here is
// always found there.
function LegacyHomepage() {
	const { name } = useParams();
	const known = name !== 'gokul' && user.some((e: { name?: string }) => e.name?.toLowerCase() === name);
	return known ? (
		<Suspense fallback={null}>
			<Homepage />
		</Suspense>
	) : (
		<Navigate to="/" replace />
	);
}

const router = createBrowserRouter([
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
]);

function App() {
	return (
		<React.StrictMode>
			<RouterProvider router={router} />
		</React.StrictMode>
	);
}

export default App;
