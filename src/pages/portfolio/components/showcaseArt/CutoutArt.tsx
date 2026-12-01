// Video Background Effect: a sharp head-and-shoulders figure over a blurred backdrop, with a face-crop frame.
import './cutoutArt.css';

const BLOBS = ['a', 'b', 'c', 'd'] as const;

export default function CutoutArt() {
	return (
		<div className="gk-art-cut">
			<div className="gk-art-cut__backdrop">
				{BLOBS.map((blob) => (
					<span key={blob} className={`gk-art-cut__blob gk-art-cut__blob--${blob}`} />
				))}
			</div>
			<span className="gk-art-cut__ratio">16:9</span>
			<svg className="gk-art-cut__figure" viewBox="0 0 100 100">
				<defs>
					<linearGradient id="gk-art-cut-skin" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0" className="gk-art-cut__stop-light" />
						<stop offset="1" className="gk-art-cut__stop-dark" />
					</linearGradient>
				</defs>
				<path
					className="gk-art-cut__body"
					d="M12 100 C12 80 28 68 42 66 L42 50 L58 50 L58 66 C72 68 88 80 88 100 Z"
				/>
				<circle className="gk-art-cut__body" cx="50" cy="38" r="15" />
				<g className="gk-art-cut__frame">
					<path d="M31 27 V20 H38" />
					<path d="M62 20 H69 V27" />
					<path d="M69 49 V56 H62" />
					<path d="M38 56 H31 V49" />
				</g>
			</svg>
		</div>
	);
}
