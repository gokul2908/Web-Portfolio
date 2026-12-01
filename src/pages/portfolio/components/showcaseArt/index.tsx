// The small illustration on each Showcase card, picked by the Showcase's `art` key. Pure CSS and inline SVG,
// decorative only (aria-hidden). Every panel is 16:10, clips its contents and sizes its drawing in container
// units (cqi), so it scales with the card.
import type { ShowcaseArt as ArtKey } from '../../content';
import KeyboardArt from './KeyboardArt';
import LatticeArt from './LatticeArt';
import RoadArt from './RoadArt';
import OrbsArt from './OrbsArt';
import CutoutArt from './CutoutArt';
import './art.css';

function ArtFor({ art }: { art: ArtKey }) {
	switch (art) {
		case 'keyboard':
			return <KeyboardArt />;
		case 'lattice':
			return <LatticeArt />;
		case 'road':
			return <RoadArt />;
		case 'orbs':
			return <OrbsArt />;
		case 'cutout':
			return <CutoutArt />;
	}
}

export default function ShowcaseArt({ art, className }: { art: ArtKey; className?: string }) {
	return (
		<div className={`gk-art gk-art--${art}${className ? ` ${className}` : ''}`} aria-hidden="true">
			<ArtFor art={art} />
		</div>
	);
}
