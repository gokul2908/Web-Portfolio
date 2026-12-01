// Contact: the big line, a prominent email button, the other links as rows, open space for the 3D core, footer.
import type { ReactElement } from 'react';
import { contact, sections, type ContactLink } from '../content';
import { usePortfolioActions } from '../lib/actions';
import { useReveal } from '../lib/useReveal';
import './contact.css';

const stroke = {
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.6,
	strokeLinecap: 'round',
	strokeLinejoin: 'round',
} as const;

function Icon({ id }: { id: ContactLink['id'] | 'arrow' | 'arrow-out' }): ReactElement {
	let shape: ReactElement;
	switch (id) {
		case 'email':
			shape = (
				<>
					<rect x="3" y="5" width="18" height="14" rx="2.5" {...stroke} />
					<path d="M4 7l8 6 8-6" {...stroke} />
				</>
			);
			break;
		case 'linkedin':
			shape = (
				<>
					<rect x="3" y="3" width="18" height="18" rx="3" {...stroke} />
					<path d="M8 10.5V17M8 7.5v.01M12 17v-6.5M12 13.5c0-1.8 1-3 2.6-3s2.4 1.1 2.4 3V17" {...stroke} />
				</>
			);
			break;
		case 'github':
			shape = (
				<path
					d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
					{...stroke}
				/>
			);
			break;
		case 'leetcode':
			shape = <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" {...stroke} />;
			break;
		case 'resume':
			shape = (
				<>
					<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" {...stroke} />
					<path d="M14 3v5h5M9 13h6M9 17h6" {...stroke} />
				</>
			);
			break;
		case 'arrow-out':
			shape = <path d="M7 17L17 7M8 7h9v9" {...stroke} />;
			break;
		default:
			shape = <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />;
	}
	return (
		<svg
			className="gk-contact__icon"
			viewBox="0 0 24 24"
			width="20"
			height="20"
			aria-hidden="true"
			focusable="false"
		>
			{shape}
		</svg>
	);
}

function LinkRow({ link, onResume }: { link: ContactLink; onResume: () => void }): ReactElement {
	const body = (
		<>
			<Icon id={link.id} />
			<span className="gk-contact__row-label">{link.label}</span>
			<span className="gk-contact__arrow">
				<Icon id={link.external ? 'arrow-out' : 'arrow'} />
			</span>
		</>
	);

	if (link.id === 'resume') {
		return (
			<button type="button" className="gk-contact__row" onClick={onResume}>
				{body}
			</button>
		);
	}
	return (
		<a
			className="gk-contact__row"
			href={link.href}
			target={link.external ? '_blank' : undefined}
			rel={link.external ? 'noopener noreferrer' : undefined}
		>
			{body}
			{link.external && <span className="gk-visually-hidden"> (opens in a new tab)</span>}
		</a>
	);
}

export default function Contact(): ReactElement {
	const ref = useReveal<HTMLDivElement>();
	const { openResume } = usePortfolioActions();
	const { contact: heading } = sections;
	const email = contact.links.find((link) => link.id === 'email');
	const others = contact.links.filter((link) => link.id !== 'email');

	return (
		<section id={heading.id} className="gk-section gk-veil gk-contact" aria-labelledby="gk-contact-title">
			<div ref={ref} className="gk-container gk-contact__inner gk-reveal">
				<span className="gk-label">{heading.label}</span>
				<h2 id="gk-contact-title" className="gk-contact__big">
					{contact.bigLine}
				</h2>
				{email && (
					<a className="gk-contact__email" href={email.href}>
						<Icon id="email" />
						<span className="gk-contact__email-text">
							<span className="gk-contact__email-label">{email.label}</span>
							<span className="gk-contact__email-address">{contact.email}</span>
						</span>
						<span className="gk-contact__arrow">
							<Icon id="arrow" />
						</span>
					</a>
				)}
				<ul className="gk-contact__links" role="list">
					{others.map((link) => (
						<li key={link.id}>
							<LinkRow link={link} onResume={openResume} />
						</li>
					))}
				</ul>
			</div>
			<div className="gk-contact__space" aria-hidden="true" />
			<footer className="gk-container gk-contact__footer">
				<p>{contact.footer}</p>
			</footer>
		</section>
	);
}
