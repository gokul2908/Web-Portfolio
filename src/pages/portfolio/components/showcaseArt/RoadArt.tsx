// Neon Drift: a neon road receding to the horizon, lane lines streaming past, blocks and a pillar coming at a ship.
import './roadArt.css';

const OBSTACLES = ['block-a', 'pillar', 'block-b'] as const;

export default function RoadArt() {
	return (
		<div className="gk-art-road">
			<span className="gk-art-road__sun" />
			<div className="gk-art-road__stage">
				<div className="gk-art-road__floor">
					<span className="gk-art-road__scroll" />
				</div>
			</div>
			<span className="gk-art-road__haze" />
			{OBSTACLES.map((kind) => (
				<span key={kind} className={`gk-art-road__obstacle gk-art-road__obstacle--${kind}`} />
			))}
			<svg className="gk-art-road__ship" viewBox="0 0 24 12">
				<path d="M12 0.8 L23 10.6 L12 8.2 L1 10.6 Z" />
				<path className="gk-art-road__ship-glow" d="M8.5 9.6 L12 8.6 L15.5 9.6 L12 11.4 Z" />
			</svg>
		</div>
	);
}
