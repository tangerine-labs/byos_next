import {
	color,
	createPx,
	DayColumn,
	DayHeader,
	dayHeaderHeight,
	EventItem,
	fontSize,
	Legend,
	MonthGrid,
	monthGridHeadHeight,
	monthGridWidth,
	Notice,
	Screen,
	ScreenHeader,
	SpanBlock,
	scaleFor,
	space,
} from "@/components/eink";
import type { GoogleCalendarData } from "./getData";

type Props = Partial<GoogleCalendarData> & {
	width?: number;
	height?: number;
};

/** Browser-safe (no data loading), so Storybook can render it. */
export default function GoogleCalendar({
	width = 1600,
	height = 1200,
	connected = false,
	configured = false,
	monthTitle = "",
	weekdayInitials = [],
	monthCells = [],
	monthWeeks = [],
	nextMonthTitle = "",
	nextMonthCells = [],
	nextMonthWeeks = [],
	weekDays = [],
	spanningEvents = [],
	weekNumber = 0,
	showWeekNumbers = true,
	calendars = [],
}: Props) {
	const px = createPx(scaleFor(width, height));
	// Same grid for all three week-view rows, so their columns line up.
	const weekColumns = {
		gridTemplateColumns: "repeat(7, 1fr)",
		gap: px(space.hair),
	};

	return (
		<Screen width={width} height={height}>
			<div
				className="flex h-full w-full flex-col font-inter"
				style={{
					padding: px(space.page),
					backgroundColor: color.surface,
					color: color.text,
				}}
			>
				<ScreenHeader
					title={monthTitle}
					subtitle={`${showWeekNumbers ? `Uge ${weekNumber} · ` : ""}Google Kalender`}
					px={px}
				/>

				{/* Body: month overview (left) + week view (right) */}
				<div
					className="grid flex-1"
					style={{
						gridTemplateColumns: `${monthGridWidth(px)}px 1fr`,
						gap: px(space["5xl"]),
						paddingTop: px(space["3xl"]),
						minHeight: 0,
					}}
				>
					{/* paddingTop lines the day cells up with the week-view events. */}
					<section
						className="flex flex-col"
						style={{
							minHeight: 0,
							paddingTop: dayHeaderHeight(px) - monthGridHeadHeight(px),
						}}
					>
						<MonthGrid
							cells={monthCells}
							weeks={monthWeeks}
							weekdayInitials={weekdayInitials}
							px={px}
						/>
						<div style={{ marginTop: px(space["4xl"]) }}>
							<span
								className="font-inter font-bold leading-none"
								style={{
									fontSize: px(fontSize.monthTitle),
									color: color.text,
									textTransform: "capitalize",
									display: "block",
									marginBottom: px(space.md),
								}}
							>
								{nextMonthTitle}
							</span>
							<MonthGrid
								cells={nextMonthCells}
								weeks={nextMonthWeeks}
								weekdayInitials={weekdayInitials}
								variant="dotted"
								px={px}
							/>
						</div>
						{calendars.length > 0 && <Legend items={calendars} px={px} />}
					</section>

					{/* Week view: headers, the spanning all-day band, then day columns */}
					{connected ? (
						<section
							className="flex flex-col"
							style={{ gap: px(space.md), minHeight: 0 }}
						>
							<div className="grid shrink-0" style={weekColumns}>
								{weekDays.map((day) => (
									<DayHeader
										key={day.dateStr}
										weekday={day.weekdayLabel}
										dayNumber={day.dayNum}
										isToday={day.isToday}
										px={px}
									/>
								))}
							</div>
							{spanningEvents.length > 0 && (
								<div
									className="grid shrink-0"
									style={{ ...weekColumns, rowGap: px(3) }}
								>
									{spanningEvents.map((span) => (
										<SpanBlock
											key={`${span.row}-${span.startIndex}-${span.title}`}
											{...span}
											px={px}
										/>
									))}
								</div>
							)}
							<div
								className="grid flex-1"
								style={{ ...weekColumns, minHeight: 0 }}
							>
								{weekDays.map((day) => (
									<DayColumn key={day.dateStr} px={px}>
										{day.events.map((event, i) => (
											<EventItem
												key={`${day.dateStr}-${i}`}
												time={event.allDay ? "hele dagen" : event.startLabel}
												title={event.title}
												colors={event.colors}
												px={px}
											/>
										))}
									</DayColumn>
								))}
							</div>
						</section>
					) : (
						<Notice
							title="Google Kalender"
							message={
								configured
									? "Forbind din Google-konto i dashboardet for at se dine begivenheder her."
									: "Google-integrationen er ikke konfigureret. Tilføj GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET og GOOGLE_TOKEN_ENCRYPTION_KEY."
							}
							px={px}
						/>
					)}
				</div>
			</div>
		</Screen>
	);
}
