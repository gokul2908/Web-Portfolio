// Fixed top bar: logo, section links with an active marker, Resume button, scroll-progress line, and a
// full-screen menu on phones. Scroll work happens in one rAF-throttled listener with no React state per frame.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactElement } from 'react';
import { meta, nav, type NavItem } from '../content';
import { usePortfolioActions } from '../lib/actions';
import './nav.css';

type ActiveId = NavItem['id'] | null;

const SCROLLED_AT = 40;
const DESKTOP_QUERY = '(min-width: 761px)';
const MENU_ID = 'gk-nav-menu';

/** Which nav section the reading line (40% down the viewport) is in; Contact once the page bottom is reached. */
function findActive(): ActiveId {
	const doc = document.documentElement;
	const vh = window.innerHeight;
	if (window.scrollY + vh >= doc.scrollHeight - 2) return nav.items[nav.items.length - 1].id;
	const line = vh * 0.4;
	let active: ActiveId = null;
	for (const item of nav.items) {
		const el = document.getElementById(item.id);
		if (el && el.getBoundingClientRect().top <= line) active = item.id;
	}
	return active;
}

function MenuIcon({ open }: { open: boolean }): ReactElement {
	return (
		<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
			{open ? (
				<path
					d="M6 6l12 12M18 6L6 18"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.75"
					strokeLinecap="round"
				/>
			) : (
				<path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
			)}
		</svg>
	);
}

export default function Nav(): ReactElement {
	const { openResume } = usePortfolioActions();
	const [active, setActive] = useState<ActiveId>(null);
	const [open, setOpen] = useState(false);

	const headerRef = useRef<HTMLElement>(null);
	const progressRef = useRef<HTMLDivElement>(null);
	const menuButtonRef = useRef<HTMLButtonElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);
	const restoreFocusRef = useRef(true);

	// Glass state, progress line and active link from one throttled scroll/resize listener.
	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const doc = document.documentElement;
			const y = window.scrollY;
			const max = Math.max(1, doc.scrollHeight - window.innerHeight);
			headerRef.current?.classList.toggle('is-scrolled', y > SCROLLED_AT);
			if (progressRef.current) {
				progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
			}
			const next = findActive();
			setActive((prev) => (prev === next ? prev : next));
		};
		const schedule = () => {
			if (!frame) frame = window.requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	}, []);

	const closeMenu = useCallback((restoreFocus: boolean) => {
		restoreFocusRef.current = restoreFocus;
		setOpen(false);
	}, []);

	// Lock page scroll while the menu is open. Layout effect so the lock is released before any follow-up scroll.
	useLayoutEffect(() => {
		if (!open) return;
		const root = document.documentElement;
		const previous = root.style.overflow;
		root.style.overflow = 'hidden';
		return () => {
			root.style.overflow = previous;
		};
	}, [open]);

	// While open: focus the first item, trap Tab, close on Escape. On close: give focus back to the menu button, or
	// at least take it out of the now hidden overlay.
	useEffect(() => {
		if (!open) return;
		const overlay = overlayRef.current;
		const menuButton = menuButtonRef.current;
		const focusables = () =>
			Array.from(overlay?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
		focusables()[0]?.focus();

		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				closeMenu(true);
				return;
			}
			if (event.key !== 'Tab') return;
			const items = focusables();
			if (items.length === 0) return;
			const first = items[0];
			const last = items[items.length - 1];
			const current = document.activeElement;
			if (event.shiftKey && (current === first || !overlay?.contains(current))) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && (current === last || !overlay?.contains(current))) {
				event.preventDefault();
				first.focus();
			}
		};
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('keydown', onKey);
			if (restoreFocusRef.current) menuButton?.focus({ preventScroll: true });
			else if (document.activeElement instanceof HTMLElement && overlay?.contains(document.activeElement)) {
				document.activeElement.blur();
			}
		};
	}, [open, closeMenu]);

	// Close (without moving focus to the now hidden button) when the viewport grows to desktop.
	useEffect(() => {
		if (!open || typeof window.matchMedia !== 'function') return;
		const query = window.matchMedia(DESKTOP_QUERY);
		const onChange = () => {
			if (query.matches) closeMenu(false);
		};
		onChange();
		query.addEventListener('change', onChange);
		return () => query.removeEventListener('change', onChange);
	}, [open, closeMenu]);

	// With the menu closed the browser follows the link itself (smooth scroll and scroll-margin come from CSS, and
	// the focus starting point moves to the section). From the open menu: close it first, then navigate.
	const onLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
		if (!open || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
			return;
		}
		event.preventDefault();
		closeMenu(false);
		// The scroll lock is released in the commit above; navigate on the next frame. (Setting `location.hash` to the
		// current value would do nothing; assigning the href navigates again.)
		window.requestAnimationFrame(() => {
			window.location.href = `#${id}`;
		});
	};

	// The Resume dialog gives focus back to whatever had it when it opened, so that must not be the hidden menu.
	const onResumeFromMenu = () => {
		closeMenu(false);
		menuButtonRef.current?.focus({ preventScroll: true });
		openResume();
	};

	return (
		<>
			<header ref={headerRef} className="gk-nav">
				<nav className="gk-container gk-nav__inner" aria-label="Main">
					<a className="gk-nav__logo" href="#home" onClick={(e) => onLinkClick(e, 'home')}>
						{meta.logoText}
						<span className="gk-visually-hidden"> home</span>
					</a>
					<ul className="gk-nav__links" role="list">
						{nav.items.map((item) => (
							<li key={item.id}>
								<a
									className="gk-nav__link"
									href={`#${item.id}`}
									aria-current={active === item.id ? 'true' : undefined}
									onClick={(e) => onLinkClick(e, item.id)}
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<button type="button" className="gk-button gk-nav__resume" onClick={openResume}>
						{nav.resumeLabel}
					</button>
					<button
						ref={menuButtonRef}
						type="button"
						className="gk-nav__menu-button"
						aria-expanded={open}
						aria-controls={MENU_ID}
						aria-label={nav.menuLabel}
						onClick={() => setOpen(true)}
					>
						<MenuIcon open={false} />
					</button>
				</nav>
				<div className="gk-nav__progress" aria-hidden="true">
					<div ref={progressRef} className="gk-nav__progress-bar" />
				</div>
			</header>

			<div
				ref={overlayRef}
				id={MENU_ID}
				className={open ? 'gk-menu is-open' : 'gk-menu'}
				role="dialog"
				aria-modal="true"
				aria-label="Menu"
				aria-hidden={!open}
			>
				<div className="gk-container gk-menu__top">
					<span className="gk-nav__logo" aria-hidden="true">
						{meta.logoText}
					</span>
					<button
						type="button"
						className="gk-nav__menu-button gk-menu__close"
						aria-label={nav.closeLabel}
						onClick={() => closeMenu(true)}
					>
						<MenuIcon open />
					</button>
				</div>
				<nav className="gk-container gk-menu__body" aria-label="Menu">
					<ol className="gk-menu__links" role="list">
						{nav.items.map((item, index) => (
							<li key={item.id} style={{ transitionDelay: open ? `${80 + index * 50}ms` : '0ms' }}>
								<a
									className="gk-menu__link"
									href={`#${item.id}`}
									aria-current={active === item.id ? 'true' : undefined}
									onClick={(e) => onLinkClick(e, item.id)}
								>
									<span className="gk-menu__index" aria-hidden="true">
										{String(index + 1).padStart(2, '0')}
									</span>
									{item.label}
								</a>
							</li>
						))}
					</ol>
					<button
						type="button"
						className="gk-button gk-button--primary gk-menu__resume"
						onClick={onResumeFromMenu}
					>
						{nav.resumeLabel}
					</button>
				</nav>
			</div>
		</>
	);
}
