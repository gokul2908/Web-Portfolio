// Skills: one compact card per group, pills revealed with a short stagger.
import type { CSSProperties, ReactElement } from 'react';
import { sections, skills, type SkillGroup } from '../content';
import { useReveal } from '../lib/useReveal';
import './skills.css';

function GroupCard({ group, index }: { group: SkillGroup; index: number }): ReactElement {
	const ref = useReveal<HTMLDivElement>();

	return (
		<div ref={ref} className="gk-skills__group gk-reveal" style={{ '--gk-group': index } as CSSProperties}>
			<h3 className="gk-skills__name">
				<span className="gk-skills__count" aria-hidden="true">
					{String(group.skills.length).padStart(2, '0')}
				</span>
				{group.name}
			</h3>
			<ul className="gk-skills__list" role="list">
				{group.skills.map((skill, i) => (
					<li key={skill} className="gk-pill gk-skills__pill" style={{ '--gk-i': i } as CSSProperties}>
						{skill}
					</li>
				))}
			</ul>
		</div>
	);
}

export default function Skills(): ReactElement {
	const ref = useReveal<HTMLDivElement>();
	const { skills: heading } = sections;

	return (
		<section id={heading.id} className="gk-section gk-veil gk-skills-section" aria-labelledby="gk-skills-title">
			<div className="gk-container">
				<div ref={ref} className="gk-reveal">
					<span className="gk-label">{heading.label}</span>
					<h2 id="gk-skills-title">{heading.heading}</h2>
				</div>
				<div className="gk-skills">
					{skills.map((group, index) => (
						<GroupCard key={group.name} group={group} index={index} />
					))}
				</div>
			</div>
		</section>
	);
}
