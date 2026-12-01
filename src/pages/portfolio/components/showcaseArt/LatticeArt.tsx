// 3D Tic-Tac-Toe: the flat 3x3 board seen in perspective, box-like X pieces and ring O pieces, one winning line.
import './latticeArt.css';

/** Board cells left to right, top to bottom. X holds the diagonal that wins. */
const CELLS: ('x' | 'o' | null)[] = ['x', null, 'o', 'o', 'x', null, null, null, 'x'];

export default function LatticeArt() {
	return (
		<div className="gk-art-ttt">
			<div className="gk-art-ttt__board">
				{CELLS.map((piece, i) => (
					<span key={i} className="gk-art-ttt__cell">
						{piece && <span className={`gk-art-ttt__piece gk-art-ttt__piece--${piece}`} />}
					</span>
				))}
				<span className="gk-art-ttt__win" />
			</div>
		</div>
	);
}
