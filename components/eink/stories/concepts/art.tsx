import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/fraunces/opsz.css";
import type { CSSProperties, ReactNode } from "react";

export const sans = "'Archivo Variable', sans-serif";
export const serif = "'Fraunces Variable', serif";

/** Archivo at any weight and width (62 condensed to 125 expanded). */
export const type = (
	size: number,
	weight = 600,
	width = 100,
): CSSProperties => ({
	fontFamily: sans,
	fontSize: size,
	fontWeight: weight,
	fontStretch: `${width}%`,
});

export function Art({
	label,
	children,
}: {
	label: string;
	children: ReactNode;
}) {
	return (
		<svg
			width="1600"
			height="1200"
			viewBox="0 0 1600 1200"
			role="img"
			aria-label={label}
			style={{ display: "block" }}
		>
			{children}
		</svg>
	);
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * An ordered-dither tile in one pure ink, on whole pixels, so it reaches the
 * panel untouched. `level` is ink coverage in sixteenths.
 */
export function Grain({
	id,
	color,
	level,
	dot = 2,
}: {
	id: string;
	color: string;
	level: number;
	dot?: number;
}) {
	return (
		<pattern
			id={id}
			width={dot * 4}
			height={dot * 4}
			patternUnits="userSpaceOnUse"
		>
			{bayer.map((threshold, i) =>
				threshold < level ? (
					<rect
						key={threshold}
						x={(i % 4) * dot}
						y={Math.floor(i / 4) * dot}
						width={dot}
						height={dot}
						fill={color}
						shapeRendering="crispEdges"
					/>
				) : null,
			)}
		</pattern>
	);
}
