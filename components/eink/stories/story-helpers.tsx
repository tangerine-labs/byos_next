import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { floydSteinbergQuantize } from "@/lib/render/quantize";
import { parseHexColor } from "@/lib/trmnl/palette-colors";
import { createPx, ink, Screen } from "..";

/** Stories render at the 1600×1200 reference scale. */
export const px = createPx(1);

/** Runs a component through the same tree processing as a real screen. */
export function Canvas({
	width,
	height,
	children,
}: {
	width: number;
	height: number;
	children: ReactNode;
}) {
	return (
		<div style={{ background: ink.white, color: ink.black, width, height }}>
			<Screen width={width} height={height}>
				{children}
			</Screen>
		</div>
	);
}

const palette = Object.values(ink).map((hex) => {
	const { r, g, b } = parseHexColor(hex);
	return [r, g, b];
});

function nearestInk(pixel: readonly number[]): number[] {
	const distance = (color: number[]) =>
		color.reduce((sum, c, i) => sum + (c - pixel[i]) ** 2, 0);
	return palette.reduce((best, color) =>
		distance(color) < distance(best) ? color : best,
	);
}

/**
 * A magnified Floyd–Steinberg sample. Only images are dithered in production;
 * flat colours snap to the nearest ink instead.
 */
export function DitheredSample({
	hex,
	opacity = 1,
	line = false,
	zoom = 8,
}: {
	hex: string;
	/** Opacity over white. */
	opacity?: number;
	/** Draw a 1px vertical line instead of a fill. */
	line?: boolean;
	zoom?: number;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const side = 16;

	useEffect(() => {
		const context = ref.current?.getContext("2d");
		if (!context) return;
		const { r, g, b } = parseHexColor(hex);
		const over = (c: number) => Math.round(c * opacity + 255 * (1 - opacity));
		const rgb = new Uint8Array(side * side * 3).fill(255);
		for (let i = 0; i < side * side; i++) {
			if (!line || i % side === side / 2)
				rgb.set([over(r), over(g), over(b)], i * 3);
		}
		const out = floydSteinbergQuantize(rgb, side, side, 3, nearestInk);
		for (let i = 0; i < side * side; i++) {
			context.fillStyle = `rgb(${out.slice(i * 3, i * 3 + 3).join(",")})`;
			context.fillRect(i % side, Math.floor(i / side), 1, 1);
		}
	}, [hex, opacity, line]);

	return (
		<canvas
			ref={ref}
			width={side}
			height={side}
			style={{
				width: side * zoom,
				height: side * zoom,
				imageRendering: "pixelated",
				border: "1px solid #999",
			}}
		/>
	);
}
