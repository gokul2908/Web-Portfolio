// Showcases (`#work`): five tilting cards, the Typing Trainer as a wide feature card.
// Each card has exactly one focusable control, the action; for links its hit area is stretched over the whole card in
// CSS (the description and tech pills stay above it, so their text can be selected). The camera action is not
// stretched: only its own button opens the camera dialog.
import { Link } from 'react-router-dom';
import { sections, showcases, type Showcase } from '../content';
import { usePortfolioActions } from '../lib/actions';
import { useReveal } from '../lib/useReveal';
import TiltCard from '../components/TiltCard';
import ShowcaseArt from '../components/showcaseArt';
import './showcases.css';

function ArrowIcon() {
	return (
		<svg className="gk-showcase__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" />
		</svg>
	);
}

function ShowcaseAction({ showcase }: { showcase: Showcase }) {
	const { openVideoEffect } = usePortfolioActions();
	const { action, title } = showcase;
	// Outlined on purpose: one quiet action per card; the Intro keeps the only filled (primary) button in view.
	const className = 'gk-button gk-showcase__action';
	// The visible label repeats across cards ("Open the Playground"), so the accessible name adds the title,
	// unless the label already says it ("Play Neon Drift").
	const named = action.label.toLowerCase().includes(title.toLowerCase());
	const content = (
		<>
			{action.label}
			{!named && <span className="gk-visually-hidden">: {title}</span>}
			<ArrowIcon />
		</>
	);

	switch (action.type) {
		case 'route':
			return (
				<Link className={className} to={action.to}>
					{content}
				</Link>
			);
		case 'href':
			return (
				<a
					className={className}
					href={action.href}
					target={action.external ? '_blank' : undefined}
					rel={action.external ? 'noopener noreferrer' : undefined}
				>
					{content}
				</a>
			);
		case 'openVideoEffect':
			return (
				<button type="button" className={`${className} gk-showcase__action--own`} onClick={openVideoEffect}>
					{content}
				</button>
			);
	}
}

function ShowcaseCard({ showcase, index }: { showcase: Showcase; index: number }) {
	const ref = useReveal<HTMLLIElement>();
	const feature = index === 0;
	// Light stagger across each row of two; the feature card leads.
	const delay = feature ? 0 : ((index - 1) % 2) * 110;

	return (
		<li
			ref={ref}
			className={`gk-showcases__item gk-reveal${feature ? ' gk-showcases__item--feature' : ''}`}
			style={delay ? { transitionDelay: `${delay}ms` } : undefined}
		>
			<TiltCard className={`gk-showcase${feature ? ' gk-showcase--feature' : ''}`} maxTilt={feature ? 5 : 8}>
				<ShowcaseArt art={showcase.art} className="gk-showcase__art gk-tilt-layer" />
				<span className={`gk-showcase__kind gk-showcase__kind--${showcase.kind.toLowerCase()} gk-tilt-layer`}>
					{showcase.kind}
				</span>
				<h3 className="gk-showcase__title gk-tilt-layer">{showcase.title}</h3>
				<p className="gk-showcase__desc gk-tilt-layer">{showcase.description}</p>
				<ul className="gk-showcase__tech gk-tilt-layer" role="list" aria-label="Tech used">
					{showcase.tech.map((tech) => (
						<li key={tech} className="gk-pill">
							{tech}
						</li>
					))}
				</ul>
				<ShowcaseAction showcase={showcase} />
			</TiltCard>
		</li>
	);
}

export default function Showcases() {
	const headRef = useReveal<HTMLDivElement>();
	const { work } = sections;

	return (
		<section id={work.id} className="gk-section gk-veil gk-showcases-section" aria-labelledby="gk-work-title">
			<div className="gk-container">
				<div ref={headRef} className="gk-showcases__head gk-reveal">
					<span className="gk-label">{work.label}</span>
					<h2 id="gk-work-title">{work.heading}</h2>
				</div>
				<ul className="gk-showcases" role="list">
					{showcases.map((showcase, index) => (
						<ShowcaseCard key={showcase.id} showcase={showcase} index={index} />
					))}
				</ul>
			</div>
		</section>
	);
}
