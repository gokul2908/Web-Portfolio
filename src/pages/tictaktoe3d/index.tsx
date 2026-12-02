import React, { ReactElement, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface Player {
	name: string;
	color: string;
	mark: 'X' | 'O';
}

function TicTacToe3D(): ReactElement {
	const mountRef = useRef<HTMLDivElement>(null);

	// three.js cannot parse oklch() and <input type="color"> needs #rrggbb, so colours here are hex.
	const [player1, setPlayer1] = useState<Player>({
		name: '',
		color: '#ef4444',
		mark: 'X',
	});
	const [player2, setPlayer2] = useState<Player>({
		name: '',
		color: '#3b82f6',
		mark: 'O',
	});
	const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
	const [gameStarted, setGameStarted] = useState(false);
	const [winner, setWinner] = useState<string | null>(null);
	const [isDraw, setIsDraw] = useState(false);
	// Bumped by "Play again" so the board is rebuilt.
	const [round, setRound] = useState(0);

	// The scene effect runs once per round, so its click handler reads the live game state from this ref
	// instead of from values captured when the effect started.
	const gameRef = useRef<{ players: [Player, Player]; turn: Player | null; over: boolean }>({
		players: [player1, player2],
		turn: null,
		over: false,
	});

	useEffect(() => {
		const mount = mountRef.current;
		if (!mount || !gameStarted) return;

		// Scene Setup
		const scene = new THREE.Scene();
		scene.background = new THREE.Color('#f5f5f5');

		const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 1000);
		camera.position.set(4, 6, 4);

		const renderer = new THREE.WebGLRenderer({ antialias: true });
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		renderer.setSize(mount.clientWidth, mount.clientHeight);
		mount.appendChild(renderer.domElement);

		const controls = new OrbitControls(camera, renderer.domElement);
		controls.enableDamping = true;

		// Lighting
		const ambient = new THREE.AmbientLight(0xffffff, 0.8);
		scene.add(ambient);
		const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
		dirLight.position.set(5, 10, 5);
		scene.add(dirLight);

		// Board
		const gridSize = 3;
		const cellSize = 1.5;
		const cells: THREE.Mesh[] = [];
		const cellGeo = new THREE.PlaneGeometry(cellSize, cellSize);

		const half = ((gridSize - 1) * cellSize) / 2;

		for (let row = 0; row < gridSize; row++) {
			for (let col = 0; col < gridSize; col++) {
				const cellMat = new THREE.MeshStandardMaterial({
					color: '#d9d9d9',
					side: THREE.DoubleSide,
				});
				const cell = new THREE.Mesh(cellGeo, cellMat);
				cell.rotation.x = -Math.PI / 2;
				cell.position.set(col * cellSize - half, 0, row * cellSize - half);
				cell.userData = { row, col, mark: null };
				scene.add(cell);
				cells.push(cell);

				// Border lines
				const border = new THREE.LineSegments(
					new THREE.EdgesGeometry(cellGeo),
					new THREE.LineBasicMaterial({ color: '#4d4d4d' }),
				);
				border.rotation.x = -Math.PI / 2;
				// Lifted a hair above the cells, or the lines flicker into them.
				border.position.copy(cell.position).setY(0.005);
				scene.add(border);
			}
		}

		// Raycaster
		const raycaster = new THREE.Raycaster();
		const mouse = new THREE.Vector2();

		function checkWinCondition(): 'X' | 'O' | null {
			const boardState: (null | 'X' | 'O')[][] = Array.from({ length: 3 }, () => Array(3).fill(null));
			cells.forEach((cell) => {
				boardState[cell.userData.row][cell.userData.col] = cell.userData.mark;
			});

			const lines = [
				// rows
				[boardState[0][0], boardState[0][1], boardState[0][2]],
				[boardState[1][0], boardState[1][1], boardState[1][2]],
				[boardState[2][0], boardState[2][1], boardState[2][2]],
				// cols
				[boardState[0][0], boardState[1][0], boardState[2][0]],
				[boardState[0][1], boardState[1][1], boardState[2][1]],
				[boardState[0][2], boardState[1][2], boardState[2][2]],
				// diagonals
				[boardState[0][0], boardState[1][1], boardState[2][2]],
				[boardState[0][2], boardState[1][1], boardState[2][0]],
			];

			for (const line of lines) {
				if (line[0] && line[0] === line[1] && line[1] === line[2]) {
					return line[0];
				}
			}

			return null;
		}

		// A drag orbits the camera; only a press and release in the same spot places a piece.
		let downX = 0;
		let downY = 0;
		const onPointerDown = (event: PointerEvent) => {
			downX = event.clientX;
			downY = event.clientY;
		};

		const onClick = (event: MouseEvent) => {
			const game = gameRef.current;
			const player = game.turn;
			if (game.over || !player) return;
			if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;

			const rect = renderer.domElement.getBoundingClientRect();
			mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

			raycaster.setFromCamera(mouse, camera);
			const intersects = raycaster.intersectObjects(cells);
			if (intersects.length === 0) return;

			const cell = intersects[0].object;
			if (cell.userData.mark) return; // Already filled

			const material = new THREE.MeshStandardMaterial({ color: player.color });
			const markMesh =
				player.mark === 'X'
					? new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.8), material)
					: new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.15, 16, 100), material);

			if (player.mark === 'O') {
				markMesh.rotation.x = Math.PI / 2;
			}

			markMesh.position.copy(cell.position).setY(0.2);
			scene.add(markMesh);

			cell.userData.mark = player.mark;

			if (checkWinCondition()) {
				game.over = true;
				setWinner(player.name);
				return;
			}
			if (cells.every((c) => c.userData.mark)) {
				game.over = true;
				setIsDraw(true);
				return;
			}

			const next = player.mark === game.players[0].mark ? game.players[1] : game.players[0];
			game.turn = next;
			setCurrentPlayer(next);
		};

		renderer.domElement.addEventListener('pointerdown', onPointerDown);
		renderer.domElement.addEventListener('click', onClick);

		const onResize = () => {
			camera.aspect = mount.clientWidth / mount.clientHeight;
			camera.updateProjectionMatrix();
			renderer.setSize(mount.clientWidth, mount.clientHeight);
		};
		window.addEventListener('resize', onResize);

		// Animate
		let frame = 0;
		const animate = () => {
			frame = requestAnimationFrame(animate);
			controls.update();
			renderer.render(scene, camera);
		};
		animate();

		// Cleanup
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', onResize);
			renderer.domElement.removeEventListener('pointerdown', onPointerDown);
			renderer.domElement.removeEventListener('click', onClick);
			controls.dispose();
			scene.traverse((object) => {
				if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
					object.geometry.dispose();
					(object.material as THREE.Material).dispose();
				}
			});
			renderer.dispose();
			renderer.domElement.remove();
		};
	}, [gameStarted, round]);

	const startGame = () => {
		const p1 = { ...player1, name: player1.name.trim() || 'Player 1' };
		const p2 = { ...player2, name: player2.name.trim() || 'Player 2' };
		// Random first player
		const first = Math.random() < 0.5 ? p1 : p2;
		gameRef.current = { players: [p1, p2], turn: first, over: false };
		setCurrentPlayer(first);
		setWinner(null);
		setIsDraw(false);
		setGameStarted(true);
		setRound((n) => n + 1);
	};

	return (
		<div className="w-full h-screen relative bg-gray-900 text-white">
			{!gameStarted && (
				<div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black bg-opacity-70 z-10 p-4">
					<h1 className="text-2xl font-bold mb-4">3D Tic Tac Toe</h1>
					<div className="flex gap-4">
						<div className="flex flex-col">
							<input
								type="text"
								placeholder="Player 1 Name"
								value={player1.name}
								onChange={(e) =>
									setPlayer1({
										...player1,
										name: e.target.value,
									})
								}
								className="p-2 bg-white text-black placeholder-gray-500 rounded"
							/>
							<input
								type="color"
								value={player1.color}
								onChange={(e) =>
									setPlayer1({
										...player1,
										color: e.target.value,
									})
								}
								className="mt-2"
							/>
						</div>
						<div className="flex flex-col">
							<input
								type="text"
								placeholder="Player 2 Name"
								value={player2.name}
								onChange={(e) =>
									setPlayer2({
										...player2,
										name: e.target.value,
									})
								}
								className="p-2 bg-white text-black placeholder-gray-500 rounded"
							/>
							<input
								type="color"
								value={player2.color}
								onChange={(e) =>
									setPlayer2({
										...player2,
										color: e.target.value,
									})
								}
								className="mt-2"
							/>
						</div>
					</div>
					<button onClick={startGame} className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded">
						Start Game
					</button>
				</div>
			)}

			{gameStarted && (
				<div className="absolute top-4 left-4 z-10 p-2 bg-black bg-opacity-50 rounded">
					{winner || isDraw ? (
						<div className="flex items-center gap-3">
							<div className="text-lg font-bold">{winner ? `${winner} wins!` : 'It is a draw.'}</div>
							<button onClick={startGame} className="px-3 py-1 bg-blue-500 hover:bg-blue-600 rounded">
								Play again
							</button>
						</div>
					) : (
						<div className="text-lg">
							Current turn:{' '}
							<span style={{ color: currentPlayer?.color }}>
								{currentPlayer?.name} ({currentPlayer?.mark})
							</span>
						</div>
					)}
				</div>
			)}

			<div className="w-full h-full" ref={mountRef}></div>
		</div>
	);
}

export default TicTacToe3D;
