// The Intro (id `home`): label, the name as display type, role, one-liner, two actions and a scroll hint.
// Lines slide up in a stagger on load. The entrance is pure CSS (keyframes with fill `both`), so the text reaches
// its final state on time even when animation frames are throttled; under reduced motion everything is simply there.
import type { CSSProperties } from 'react';
import { intro } from '../content';
import './intro.css';

/** Position in the entrance stagger; intro.css turns it into an animation delay. */
function order(i: number): CSSProperties {
	return { '--gk-i': i } as CSSProperties;
}

const nameWords = intro.name.split(' ');
/** Stagger slots: label 0, the name's words next, then role, one-liner and actions. */
const afterName = 1 + nameWords.length;

export default function Intro() {
	return (
		<section id="home" className="gk-section gk-intro" aria-labelledby="gk-intro-title">
			<div className="gk-container">
				<div className="gk-intro__inner">
					<p className="gk-label gk-intro__label gk-intro__rise" style={order(0)}>
						{intro.label}
					</p>
					<h1 id="gk-intro-title" className="gk-intro__name">
						{nameWords.map((word, i) => (
							<span key={word}>
								{i > 0 && ' '}
								<span className="gk-intro__mask">
									<span
										className={
											i === nameWords.length - 1 && nameWords.length > 1
												? 'gk-intro__word gk-intro__word--accent'
												: 'gk-intro__word'
										}
										style={order(1 + i)}
									>
										{word}
									</span>
								</span>
							</span>
						))}
					</h1>
					<p className="gk-intro__role gk-intro__rise" style={order(afterName)}>
						{intro.role}
					</p>
					<p className="gk-intro__line gk-intro__rise" style={order(afterName + 1)}>
						{intro.oneLiner}
					</p>
					<div className="gk-intro__actions gk-intro__rise" style={order(afterName + 2)}>
						<a className="gk-button gk-button--primary" href={intro.primaryCta.href}>
							{intro.primaryCta.label}
						</a>
						<a className="gk-button" href={intro.secondaryCta.href}>
							{intro.secondaryCta.label}
						</a>
					</div>
				</div>
			</div>
			<a className="gk-intro__hint" href={intro.primaryCta.href}>
				<span className="gk-intro__hint-text">{intro.scrollHint}</span>
				<span className="gk-intro__hint-line" aria-hidden="true" />
			</a>
		</section>
	);
}
