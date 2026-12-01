// Orb Rush: a cannon fires orbs through a green multiplier gate, each splitting in two on the way to red castle cubes.
import './orbsArt.css';

/** Isometric cube positions (top vertex x, y) for a four-row castle pyramid. */
const CUBES: [number, number][] = [
	[60, 24],
	[70, 24],
	[80, 24],
	[90, 24],
	[65, 18],
	[75, 18],
	[85, 18],
	[70, 12],
	[80, 12],
	[75, 6],
];
const ORB_PAIRS = [0, 1, 2];

export default function OrbsArt() {
	return (
		<svg className="gk-art-orbs" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
			<g className="gk-art-orbs__floor">
				<path d="M0 100 L56 38 L104 38 L160 100 Z" />
			</g>
			<g className="gk-art-orbs__castle">
				{CUBES.map(([x, y]) => (
					<g key={`${x}-${y}`} transform={`translate(${x - 5} ${y})`}>
						<path className="gk-art-orbs__cube-top" d="M5 0 L10 2.5 L5 5 L0 2.5 Z" />
						<path className="gk-art-orbs__cube-left" d="M0 2.5 L5 5 L5 11 L0 8.5 Z" />
						<path className="gk-art-orbs__cube-right" d="M5 5 L10 2.5 L10 8.5 L5 11 Z" />
					</g>
				))}
			</g>
			<g className="gk-art-orbs__gate">
				<rect className="gk-art-orbs__gate-field" x="58" y="52" width="44" height="9" rx="1.5" />
				<rect className="gk-art-orbs__gate-post" x="56" y="49" width="2.4" height="14" rx="1" />
				<rect className="gk-art-orbs__gate-post" x="101.6" y="49" width="2.4" height="14" rx="1" />
				<text className="gk-art-orbs__gate-label" x="80" y="58.6" textAnchor="middle">
					x2
				</text>
			</g>
			{ORB_PAIRS.map((pair) => (
				<g key={pair} className={`gk-art-orbs__pair gk-art-orbs__pair--${pair}`}>
					<g className="gk-art-orbs__orb gk-art-orbs__orb--left">
						<circle className="gk-art-orbs__halo" cx="80" cy="80" r="4" />
						<circle className="gk-art-orbs__core" cx="80" cy="80" r="2" />
					</g>
					<g className="gk-art-orbs__orb gk-art-orbs__orb--right">
						<circle className="gk-art-orbs__halo" cx="80" cy="80" r="4" />
						<circle className="gk-art-orbs__core" cx="80" cy="80" r="2" />
					</g>
				</g>
			))}
			<g className="gk-art-orbs__cannon">
				<rect className="gk-art-orbs__barrel" x="76.5" y="78" width="7" height="14" rx="2" />
				<path className="gk-art-orbs__base" d="M68 100 A12 10 0 0 1 92 100 Z" />
			</g>
		</svg>
	);
}
