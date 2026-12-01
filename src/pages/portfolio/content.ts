// All copy and data for the portfolio at `/`. Every fact here comes from docs/redesign/BRIEF.md or from the
// source code of the Showcase it describes. Sections read from this file and take no props.

export type SectionId = 'home' | 'work' | 'about' | 'skills' | 'contact';

export type ShowcaseKind = 'Playground' | 'Game' | 'Tool';

/** Which small illustration the Showcase card draws (components/showcaseArt/*). */
export type ShowcaseArt = 'keyboard' | 'lattice' | 'road' | 'orbs' | 'cutout';

export type ShowcaseAction =
	/** In-app route, rendered with react-router `Link`. */
	| { type: 'route'; to: string; label: string }
	/** Static page or external URL, rendered with a plain `<a>`. */
	| { type: 'href'; href: string; label: string; external: boolean }
	/** Opens the Video Background Effect modal through PortfolioActions. */
	| { type: 'openVideoEffect'; label: string };

export interface Showcase {
	id: string;
	title: string;
	kind: ShowcaseKind;
	art: ShowcaseArt;
	/** Two sentences, written from the Showcase's source code. */
	description: string;
	tech: string[];
	action: ShowcaseAction;
}

export interface Job {
	company: string;
	role: string;
	start: string;
	end: string;
	points: string[];
}

export interface SkillGroup {
	name: string;
	skills: string[];
}

export interface NavItem {
	id: Exclude<SectionId, 'home'>;
	label: string;
}

export interface ContactLink {
	id: 'email' | 'linkedin' | 'github' | 'leetcode' | 'resume';
	label: string;
	href: string;
	external: boolean;
}

export interface SectionHeading {
	id: SectionId;
	/** Small mono label, e.g. `01 / WORK`. */
	label: string;
	heading: string;
}

export const person = {
	name: 'Gokulkumar M',
	role: 'Full-Stack Developer',
	location: 'Bengaluru, India',
	oneLiner:
		'I build fast, interactive web apps with React and TypeScript, and I am currently working on the chat interface of an AI video generation platform.',
	email: 'gokulkumar2908@gmail.com',
	linkedin: 'https://www.linkedin.com/in/gokulkumar-m/',
	github: 'https://github.com/gokul2908',
	leetcode: 'https://leetcode.com/u/gokulkumar',
	resumeUrl: '/assets/pdf/Resume_Gokulkumar.pdf',
} as const;

export const meta = {
	title: 'Gokulkumar M · Full-Stack Developer',
	logoText: 'GK',
} as const;

export const nav: { items: NavItem[]; resumeLabel: string; menuLabel: string; closeLabel: string } = {
	items: [
		{ id: 'work', label: 'Work' },
		{ id: 'about', label: 'About' },
		{ id: 'skills', label: 'Skills' },
		{ id: 'contact', label: 'Contact' },
	],
	resumeLabel: 'Resume',
	menuLabel: 'Open menu',
	closeLabel: 'Close menu',
};

// The Intro has no section heading (it shows the name) and Contact's big line comes from `contact`.
export const sections: Record<'work' | 'about' | 'skills', SectionHeading> & {
	contact: Omit<SectionHeading, 'heading'>;
} = {
	work: { id: 'work', label: '01 / WORK', heading: 'Things I have built' },
	about: { id: 'about', label: '02 / ABOUT', heading: 'Where I have worked' },
	skills: { id: 'skills', label: '03 / SKILLS', heading: 'What I work with' },
	contact: { id: 'contact', label: '04 / CONTACT' },
};

export const intro = {
	label: `${person.role.toUpperCase()} / ${person.location.toUpperCase()}`,
	name: person.name,
	role: person.role,
	oneLiner: person.oneLiner,
	primaryCta: { label: 'See my work', href: '#work' },
	secondaryCta: { label: 'Get in touch', href: '#contact' },
	scrollHint: 'Scroll',
} as const;

export const showcases: Showcase[] = [
	{
		id: 'typing-trainer',
		title: 'Typing Trainer',
		kind: 'Playground',
		art: 'keyboard',
		description:
			'An adaptive typing Playground. Lesson mode starts you on e t a o i n and unlocks the next letter only once you are both accurate and fast on the current ones; Passage mode has curated texts or anything you paste.',
		tech: ['React', 'TypeScript', 'localStorage'],
		action: { type: 'route', to: '/typing', label: 'Open the Playground' },
	},
	{
		id: 'tictactoe-3d',
		title: '3D Tic-Tac-Toe',
		kind: 'Playground',
		art: 'lattice',
		description:
			"Two-player Tic-Tac-Toe on a Three.js board you can orbit around. Clicks are ray-cast onto the board, and X and O land as 3D pieces in each player's colour.",
		tech: ['React', 'TypeScript', 'Three.js', 'OrbitControls'],
		action: { type: 'route', to: '/tictactoe', label: 'Open the Playground' },
	},
	{
		id: 'neon-drift',
		title: 'Neon Drift',
		kind: 'Game',
		art: 'road',
		description:
			'An endless runner down a neon track: dodge blocks and pillars, jump low bars, grab crystals, and survive as the speed climbs. Keyboard or touch, with synthesised sound.',
		tech: ['Three.js', 'JavaScript', 'Web Audio API', 'Pointer Events'],
		action: { type: 'href', href: '/games/neon-drift.html', label: 'Play Neon Drift', external: false },
	},
	{
		id: 'orb-rush',
		title: 'Orb Rush',
		kind: 'Game',
		art: 'orbs',
		description:
			'Aim a cannon that fires orbs through gates that multiply them, and bring down the castle before its cubes reach your base. Each fallen castle offers an upgrade.',
		tech: ['Three.js', 'InstancedMesh', 'JavaScript', 'Web Audio API'],
		action: { type: 'href', href: '/games/orb-rush.html', label: 'Play Orb Rush', external: false },
	},
	{
		id: 'video-background-effect',
		title: 'Video Background Effect',
		kind: 'Tool',
		art: 'cutout',
		description:
			'A webcam tool that keeps you sharp and blurs the room behind you, using MediaPipe segmentation. It also finds your face and crops the frame around it.',
		tech: ['React', 'MediaPipe Tasks Vision', 'Canvas 2D', 'getUserMedia'],
		action: { type: 'openVideoEffect', label: 'Try it with your camera' },
	},
];

export const about = {
	text: `I am ${person.name}, a ${person.role.toLowerCase()} based in ${person.location}. ${person.oneLiner}`,
	jobs: [
		{
			company: 'Meetup Systems',
			role: 'React developer (consulting)',
			start: 'Mar 2025',
			end: 'Present',
			points: [
				'Chat-based interface for an AI video generation platform with JSON-schema-validated data flow.',
				'Front end for real-time voice customisation and video preview.',
				'A chatbot answering property questions from vector embeddings of webpage data.',
			],
		},
		{
			company: 'Wow Media Pvt Ltd',
			role: 'React Developer',
			start: 'Oct 2022',
			end: 'Mar 2025',
			points: [
				'Admin panels and dashboards in React and Angular.',
				'Video-based Q&A platforms.',
				'In-browser video recording with face detection, crop, trim and background effects (MediaRecorder, MediaPipe).',
				'Performance work on FCP, LCP and Speed Index.',
				'GitHub CI/CD.',
			],
		},
		{
			company: 'Zilogic Systems',
			role: 'Software Engineer',
			start: 'Nov 2021',
			end: 'Oct 2022',
			points: [
				'Mobile apps in React Native and Kivy syncing with Bluetooth devices.',
				'A pill-tracker app.',
				'A welding-machine monitor over WebSocket and JSON-RPC.',
				'Test automation with Python and Robot Framework.',
			],
		},
	] satisfies Job[],
};

export const skills: SkillGroup[] = [
	{ name: 'Front end', skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Angular', 'Three.js'] },
	{ name: 'Back end', skills: ['Node.js', 'Express', 'MySQL', 'Python'] },
	{ name: 'Media and real-time', skills: ['MediaPipe', 'WebRTC', 'MediaRecorder'] },
	{ name: 'Tooling', skills: ['Git', 'GitHub Actions CI/CD'] },
];

export const contactLinks: ContactLink[] = [
	{ id: 'email', label: 'Email me', href: `mailto:${person.email}`, external: false },
	{ id: 'linkedin', label: 'LinkedIn', href: person.linkedin, external: true },
	{ id: 'github', label: 'GitHub', href: person.github, external: true },
	{ id: 'leetcode', label: 'LeetCode', href: person.leetcode, external: true },
	{ id: 'resume', label: 'Resume', href: person.resumeUrl, external: false },
];

export const contact = {
	bigLine: 'Have something interactive in mind? Let us talk.',
	email: person.email,
	links: contactLinks,
	footer: `© ${new Date().getFullYear()} ${person.name}. Built with React, TypeScript and Three.js.`,
};
