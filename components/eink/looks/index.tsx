import type { ComponentType } from "react";
import { Daylight } from "./daylight";
import { OneThing } from "./one-thing";
import { Poster } from "./poster";
import { Ridgeline } from "./ridgeline";
import { Transit } from "./transit";
import type { Week } from "./week";

export const looks = {
	daylight: Daylight,
	"one-thing": OneThing,
	ridgeline: Ridgeline,
	transit: Transit,
	poster: Poster,
} satisfies Record<string, ComponentType<{ week: Week }>>;

export type Look = keyof typeof looks;

/** A 4:3 design, centred and scaled to fit any panel. */
export function LookScreen({
	look,
	week,
	width,
	height,
}: {
	look: Look;
	week: Week;
	width: number;
	height: number;
}) {
	const Design = looks[look];
	return (
		<div style={{ width, height, background: "#FFFFFF" }}>
			<svg
				width={width}
				height={height}
				viewBox="0 0 1600 1200"
				role="img"
				aria-label={look}
				style={{ display: "block" }}
			>
				<Design week={week} />
			</svg>
		</div>
	);
}
