import { ink } from "../..";
import { Art, Grain, serif, type } from "./art";
import { allDayOf, clock, people, timed, type Week } from "./week";

const top = 214;
const bottom = 1176;
const from = 6;
const to = 22.5;
const left = 36;
const column = 218;
const twilight = 0.75;
const rowHeight = 48;

const y = (hour: number) =>
	Math.round(top + ((hour - from) / (to - from)) * (bottom - top));

/**
 * Place events at their time, pushing down any that would overlap. Text on the
 * dithered dusk is unreadable, so it moves to the nearest side with room.
 */
function place(week: Week, day: number) {
	const dusk = y(twilight) - y(0);
	const bands = [
		[y(week.sunrise) - dusk, y(week.sunrise)],
		[y(week.sunset), y(week.sunset) + dusk],
	];
	const placed: { at: number; event: ReturnType<typeof timed>[number] }[] = [];
	for (const event of timed(week, day)) {
		const free = (placed.at(-1)?.at ?? 0) + rowHeight;
		let at = Math.max(y(event.start), free);
		for (const [start, end] of bands) {
			if (at + rowHeight <= start || at >= end) continue;
			const above = start - rowHeight;
			const nearAbove = at - above < end - at;
			at = nearAbove && above >= free ? above : end + 2;
		}
		placed.push({ event, at });
	}
	// If the evening overflows, push the tail back up.
	let limit = bottom - rowHeight;
	for (const item of [...placed].reverse()) {
		item.at = Math.min(item.at, limit);
		limit = item.at - rowHeight;
	}
	return placed;
}

/** Big idea: the calendar is a window. Real daylight is the grid. */
export function Daylight({ week }: { week: Week }) {
	const rise = Math.max(top + 14, y(week.sunrise));
	const set = Math.min(bottom + 24, y(week.sunset));
	const step = Math.round((y(1) - y(0)) * (twilight / 3));
	return (
		<Art label="Daylight">
			<defs>
				{[ink.white, ink.yellow].map((color) =>
					[4, 8, 12].map((level) => (
						<Grain
							key={color + level}
							id={`dusk-${color.slice(1)}-${level}`}
							color={color}
							level={level}
						/>
					)),
				)}
			</defs>
			<rect width="1600" height="1200" fill={ink.black} />
			{week.days.map((day, d) => {
				const today = d === week.today;
				const light = today ? ink.yellow : ink.white;
				const x = d === 0 ? 0 : left + d * column;
				const width = d === 0 ? left + column : d === 6 ? 1600 - x : column;
				return (
					<g key={day.label}>
						<rect
							x={x}
							y={rise}
							width={width}
							height={set - rise}
							fill={light}
						/>
						{[12, 8, 4].map((level, i) => (
							<g key={level} fill={`url(#dusk-${light.slice(1)}-${level})`}>
								<rect
									x={x}
									y={rise - (i + 1) * step}
									width={width}
									height={step}
								/>
								<rect x={x} y={set + i * step} width={width} height={step} />
							</g>
						))}
						<g
							fill={today ? ink.yellow : ink.white}
							transform={`translate(${left + d * column + 10} 0)`}
						>
							<text
								y="104"
								style={{ fontFamily: serif, fontSize: 92, fontWeight: 500 }}
							>
								{day.date}
							</text>
							<text y="140" style={type(24, 700)}>
								{day.label}
							</text>
							{allDayOf(week, d).map((e, i) => (
								<text key={e.title} y={168 + i * 22} style={type(19, 500, 88)}>
									{e.title}
								</text>
							))}
						</g>
					</g>
				);
			})}
			{week.days.map((day, d) =>
				place(week, d).map(({ at, event }) => {
					const middle = at + rowHeight / 2;
					const lit = middle > rise && middle < set;
					const ground = lit
						? d === week.today
							? ink.yellow
							: ink.white
						: ink.black;
					return (
						<g
							key={day.label + event.title + event.start}
							transform={`translate(${left + d * column + 10} ${at})`}
							fill={lit ? ink.black : ink.white}
							stroke={ground}
							strokeWidth="8"
							strokeLinejoin="round"
							style={{ paintOrder: "stroke" }}
						>
							<text y="18" style={type(18, 800, 88)}>
								{clock(event.start)}
								<tspan dx="8" style={{ fontWeight: 500 }}>
									{event.who.map((p) => people[p].name).length > 3
										? "Alle"
										: event.who.map((p) => people[p].name).join(" + ")}
								</tspan>
							</text>
							<text y="40" style={type(24, 650, 88)}>
								{event.title}
							</text>
						</g>
					);
				}),
			)}
			<g
				fill={ink.black}
				stroke={ink.white}
				strokeWidth="8"
				style={{ paintOrder: "stroke", ...type(17, 700, 88) }}
				textAnchor="end"
			>
				<text x="1590" y={rise + 24}>{`Sol op ${clock(week.sunrise)}`}</text>
				<text
					x="1590"
					y={Math.min(set, 1190) - 12}
				>{`Sol ned ${clock(week.sunset)}`}</text>
			</g>
		</Art>
	);
}
