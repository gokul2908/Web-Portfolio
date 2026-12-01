// Typing Trainer: QWERTY rows with a Heatmap-style tint on the starting Keyset (e t a o i n) and one key pressing.
import './keyboardArt.css';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const KEYSET = ['e', 't', 'a', 'o', 'i', 'n'];
/** Heat per Keyset letter: 1 cyan (steady), 2 violet, 3 warm (needs work). Decorative. */
const HEAT: Record<string, 1 | 2 | 3> = { e: 1, t: 1, a: 2, o: 1, i: 3, n: 2 };
const PRESSING = 't';

export default function KeyboardArt() {
	return (
		<div className="gk-art-kb">
			<p className="gk-art-kb__keyset">
				{KEYSET.map((letter) => (
					<span key={letter} className={`gk-art-kb__chip is-heat-${HEAT[letter]}`}>
						{letter}
					</span>
				))}
				<span className="gk-art-kb__caret" />
			</p>
			<div className="gk-art-kb__board">
				{ROWS.map((row, r) => (
					<div key={row} className={`gk-art-kb__row gk-art-kb__row--${r}`}>
						{row.split('').map((letter) => {
							const heat = HEAT[letter];
							const classes = ['gk-art-kb__key'];
							if (heat) classes.push(`is-heat-${heat}`);
							if (letter === PRESSING) classes.push('is-pressing');
							if (letter === 'f' || letter === 'j') classes.push('is-home');
							return (
								<span key={letter} className={classes.join(' ')}>
									{letter}
								</span>
							);
						})}
					</div>
				))}
				<div className="gk-art-kb__row">
					<span className="gk-art-kb__key gk-art-kb__key--space" />
				</div>
			</div>
		</div>
	);
}
