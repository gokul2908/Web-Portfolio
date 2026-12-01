// About: intro text (sticky on desktop) beside a vertical timeline of the three jobs.
import type { ReactElement } from 'react';
import { about, sections, type Job } from '../content';
import { useReveal } from '../lib/useReveal';
import './about.css';

function TimelineItem({ job }: { job: Job }): ReactElement {
	const ref = useReveal<HTMLLIElement>();
	const current = job.end === 'Present';

	return (
		<li ref={ref} className={current ? 'gk-timeline__item gk-reveal is-current' : 'gk-timeline__item gk-reveal'}>
			<span className="gk-timeline__node" aria-hidden="true" />
			<p className="gk-timeline__when">
				{job.start} <span aria-hidden="true">&ndash;</span>
				<span className="gk-visually-hidden"> to </span> {job.end}
			</p>
			<h3 className="gk-timeline__company">{job.company}</h3>
			<p className="gk-timeline__role">{job.role}</p>
			<ul className="gk-timeline__points" role="list">
				{job.points.map((point) => (
					<li key={point}>{point}</li>
				))}
			</ul>
		</li>
	);
}

export default function About(): ReactElement {
	const ref = useReveal<HTMLDivElement>();
	const { about: heading } = sections;

	return (
		<section id={heading.id} className="gk-section gk-veil gk-about" aria-labelledby="gk-about-title">
			<div className="gk-container gk-about__grid">
				<div ref={ref} className="gk-about__intro gk-reveal">
					<span className="gk-label">{heading.label}</span>
					<h2 id="gk-about-title">{heading.heading}</h2>
					<p className="gk-about__text">{about.text}</p>
				</div>
				<ol className="gk-timeline" role="list">
					{about.jobs.map((job) => (
						<TimelineItem key={job.company} job={job} />
					))}
				</ol>
			</div>
		</section>
	);
}
