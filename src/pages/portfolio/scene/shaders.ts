// GLSL for the scene. Colours arrive as linear `THREE.Color` uniforms; every fragment shader ends with
// `colorspace_fragment` so the output matches the CSS tokens with or without the post-processing pass.

/** 3D simplex noise by Ian McEwan and Stefan Gustavson (Ashima Arts), MIT licence. */
const simplexNoise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
	const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
	const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
	vec3 i = floor(v + dot(v, C.yyy));
	vec3 x0 = v - i + dot(i, C.xxx);
	vec3 g = step(x0.yzx, x0.xyz);
	vec3 l = 1.0 - g;
	vec3 i1 = min(g.xyz, l.zxy);
	vec3 i2 = max(g.xyz, l.zxy);
	vec3 x1 = x0 - i1 + C.xxx;
	vec3 x2 = x0 - i2 + C.yyy;
	vec3 x3 = x0 - D.yyy;
	i = mod289(i);
	vec4 p = permute(permute(permute(
		i.z + vec4(0.0, i1.z, i2.z, 1.0))
		+ i.y + vec4(0.0, i1.y, i2.y, 1.0))
		+ i.x + vec4(0.0, i1.x, i2.x, 1.0));
	float n_ = 0.142857142857;
	vec3 ns = n_ * D.wyz - D.xzx;
	vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
	vec4 x_ = floor(j * ns.z);
	vec4 y_ = floor(j - 7.0 * x_);
	vec4 x = x_ * ns.x + ns.yyyy;
	vec4 y = y_ * ns.x + ns.yyyy;
	vec4 h = 1.0 - abs(x) - abs(y);
	vec4 b0 = vec4(x.xy, y.xy);
	vec4 b1 = vec4(x.zw, y.zw);
	vec4 s0 = floor(b0) * 2.0 + 1.0;
	vec4 s1 = floor(b1) * 2.0 + 1.0;
	vec4 sh = -step(h, vec4(0.0));
	vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
	vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
	vec3 p0 = vec3(a0.xy, h.x);
	vec3 p1 = vec3(a0.zw, h.y);
	vec3 p2 = vec3(a1.xy, h.z);
	vec3 p3 = vec3(a1.zw, h.w);
	vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
	p0 *= norm.x;
	p1 *= norm.y;
	p2 *= norm.z;
	p3 *= norm.w;
	vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
	m = m * m;
	return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

/**
 * The core blob. Each vertex of a unit icosphere is pushed along its direction by two octaves of moving noise.
 * The normal is rebuilt from two displaced neighbours a small step along the tangent and bitangent, so the
 * shading follows the distortion (works on the non-indexed IcosahedronGeometry without seams).
 */
export const coreVertex = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vNoise;

${simplexNoise}

float field(vec3 p) {
	float t = uTime;
	float n = snoise(p * uFreq + vec3(t * 0.11, t * 0.07, -t * 0.09));
	n += 0.35 * snoise(p * uFreq * 2.3 + vec3(-t * 0.13, t * 0.1, t * 0.05));
	return n;
}

vec3 displaced(vec3 dir) {
	return dir * (1.0 + uAmp * field(dir));
}

void main() {
	vec3 dir = normalize(position);
	vec3 helper = abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
	vec3 tangent = normalize(cross(dir, helper));
	vec3 bitangent = cross(dir, tangent);
	float eps = 0.015;
	float n0 = field(dir);
	vec3 p0 = dir * (1.0 + uAmp * n0);
	vec3 p1 = displaced(normalize(dir + tangent * eps));
	vec3 p2 = displaced(normalize(dir + bitangent * eps));
	// cross(tangent, bitangent) == dir, so this points outward.
	vec3 objectNormal = normalize(cross(p1 - p0, p2 - p0));
	vNoise = n0;
	vec4 world = modelMatrix * vec4(p0, 1.0);
	vWorldPos = world.xyz;
	// The core is only ever scaled uniformly, so the model matrix's 3x3 part is fine for normals.
	vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
	gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const coreFragment = /* glsl */ `
uniform vec3 uViolet;
uniform vec3 uCyan;
uniform vec3 uDeep;
uniform float uBrightness;
uniform float uTime;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vNoise;

void main() {
	vec3 N = normalize(vWorldNormal);
	vec3 V = normalize(cameraPosition - vWorldPos);
	float ndv = clamp(dot(N, V), 0.0, 1.0);
	float fresnel = pow(1.0 - ndv, 2.6);

	// Thin-film style banding: the hue slides between violet and cyan with viewing angle and the noise field.
	float band = 0.5 + 0.5 * sin(ndv * 4.2 + vNoise * 2.4 + uTime * 0.25);
	vec3 irid = mix(uViolet, uCyan, band);

	vec3 L = normalize(vec3(0.45, 0.75, 0.55));
	float wrap = 0.5 + 0.5 * dot(N, L);
	vec3 H = normalize(L + V);
	float spec = pow(max(dot(N, H), 0.0), 60.0);

	vec3 col = uDeep;
	col += irid * (0.16 + 0.42 * wrap * wrap);
	col += spec * mix(uCyan, vec3(1.0), 0.4) * 0.85;
	vec3 rim = mix(uViolet, uCyan, smoothstep(0.15, 0.85, band));
	col += rim * fresnel * 1.9;
	col *= uBrightness;

	gl_FragColor = vec4(col, 1.0);
	#include <colorspace_fragment>
}
`;

/**
 * Particle field. Points drift slowly, wrap along z so the field can stream toward the camera forever, fade near
 * the camera and in the distance, and shrink with depth.
 */
export const particlesVertex = /* glsl */ `
attribute float aSize;
attribute float aSeed;
attribute vec3 aColor;
uniform float uTime;
uniform float uTravel;
uniform float uPixelRatio;
uniform float uSizeScale;
uniform float uFade;
uniform vec2 uZRange;
varying vec3 vColor;
varying float vAlpha;

void main() {
	vec3 p = position;
	p.x += sin(uTime * 0.07 + aSeed * 17.0) * 0.35;
	p.y += cos(uTime * 0.05 + aSeed * 11.0) * 0.35;
	p.z = mod(p.z + uTravel - uZRange.x, uZRange.y) + uZRange.x;
	vec4 mv = modelViewMatrix * vec4(p, 1.0);
	float depth = -mv.z;
	gl_PointSize = min(aSize * uSizeScale * uPixelRatio / max(depth, 0.1), 48.0 * uPixelRatio);
	gl_Position = projectionMatrix * mv;
	float nearFade = smoothstep(0.6, 3.0, depth);
	float farFade = 1.0 - smoothstep(18.0, 34.0, depth);
	float twinkle = 0.7 + 0.3 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
	vAlpha = nearFade * farFade * twinkle * uFade;
	vColor = aColor;
}
`;

export const particlesFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
	float d = length(gl_PointCoord - 0.5);
	float a = 1.0 - smoothstep(0.0, 0.5, d);
	a *= a;
	a *= vAlpha;
	if (a < 0.003) discard;
	gl_FragColor = vec4(vColor, a);
	#include <colorspace_fragment>
}
`;
