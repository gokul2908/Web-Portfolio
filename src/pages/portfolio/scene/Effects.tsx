// Bloom for the `high` tier only. Subtle: a high-ish threshold so only the core's rim, the bead and the bright
// points glow; the empty page (where the text is) stays dark. The scene already glows without it.
import { Bloom, EffectComposer } from '@react-three/postprocessing';

export default function Effects() {
	return (
		<EffectComposer multisampling={4} enableNormalPass={false}>
			<Bloom mipmapBlur luminanceThreshold={0.42} luminanceSmoothing={0.25} intensity={0.65} radius={0.72} />
		</EffectComposer>
	);
}
