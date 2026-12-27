import { ink } from "../tokens";
import { type } from "./art";
import {
	allDayOf,
	clock,
	isPast,
	nextEvent,
	nothingLeft,
	peopleOf,
	shorten,
	timed,
	type Week,
} from "./week";

const rows = 5;
const columnWidth = 509;

/** Big idea: distance is the hierarchy. One fact fills the wall. */
export function OneThing({ week }: { week: Week }) {
	const next = nextEvent(week);
	const isToday = next?.day === week.today;
	// With nothing on the clock, an all-day event is still the one thing.
	const wholeDay = next ? undefined : allDayOf(week, week.today)[0];
	const title = next?.title ?? wholeDay?.title ?? "Ingen planer";
	const titleSize = Math.max(
		96,
		Math.min(190, Math.floor(1528 / (title.length * 0.55))),
	);
	const when = (day: number) =>
		day === week.today
			? "I dag"
			: day === week.today + 1
				? "I morgen"
				: `${week.days[day].label} ${week.days[day].date}`;
	const coming = [0, 1, 2]
		.map((offset) => week.today + offset)
		.filter((d) => d < week.days.length);

	return (
		<>
			<rect
				width="1600"
				height="1200"
				fill={isToday || wholeDay ? ink.yellow : ink.white}
			/>
			<text x="36" y="96" style={type(40, 700)}>
				{next ? when(next.day) : week.label}
			</text>
			<text x="1564" y="96" textAnchor="end" style={type(40, 500)}>
				{next &&
					shorten(
						peopleOf(week, next)
							.map((p) => p.name)
							.join(", "),
						1000,
						40,
					)}
			</text>
			<text
				x="800"
				y="648"
				textAnchor="middle"
				textLength="1540"
				lengthAdjust="spacingAndGlyphs"
				style={type(760, 900, 62)}
			>
				{next ? clock(next.start) : wholeDay ? "I DAG" : "Fri"}
			</text>
			<text x="30" y="828" style={type(titleSize, 800, 92)}>
				{shorten(title, 1528, titleSize, 0.54)}
			</text>
			<rect y="880" width="1600" height="320" fill={ink.black} />
			{coming.map((d, i) => {
				const lines = [
					...allDayOf(week, d)
						.filter((e) => e !== wholeDay)
						.map((e) => ({ time: "", title: e.title })),
					...timed(week, d)
						.filter((e) => e !== next && !isPast(week, e))
						.map((e) => ({ time: clock(e.start), title: e.title })),
				];
				const shown = lines.length > rows ? rows - 1 : rows;
				return (
					<g
						key={week.days[d].date}
						transform={`translate(${36 + i * columnWidth} 0)`}
						fill={d === week.today ? ink.yellow : ink.white}
					>
						<text y="936" style={type(34, 750)}>
							{week.days[d].label} {week.days[d].date}
						</text>
						{lines.length === 0 && (
							<text y="984" style={type(28, 500, 92)}>
								{next?.day === d || (wholeDay && d === week.today)
									? "Ikke andet"
									: nothingLeft(week, d)}
							</text>
						)}
						{lines.slice(0, shown).map((line, n) => (
							<text
								key={line.time + line.title}
								y={984 + n * 44}
								style={type(28, 500, 92)}
							>
								<tspan style={{ fontWeight: 800 }}>{line.time}</tspan>
								<tspan x={line.time ? 92 : 0}>
									{shorten(
										line.title,
										columnWidth - (line.time ? 116 : 24),
										28,
									)}
								</tspan>
							</text>
						))}
						{lines.length > shown && (
							<text y={984 + shown * 44} style={type(28, 500, 92)}>
								+{lines.length - shown} mere
							</text>
						)}
					</g>
				);
			})}
		</>
	);
}
