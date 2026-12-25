import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { parseHexColor } from "@/lib/display/color-palette";
import {
	applyColorDithering,
	DitheringMethod,
	parseHexPalette,
} from "@/utils/image-processing";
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
			<Screen width={width} height={height} doubling={false}>
				{children}
			</Screen>
		</div>
	);
}

const palette = Object.values(ink);

/**
 * A magnified sample run through the production Floyd–Steinberg code: the
 * exact pixels sent to the panel (their printed appearance still differs).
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
		const indices = applyColorDithering(DitheringMethod.FLOYD_STEINBERG, rgb, {
			width: side,
			height: side,
			palette: parseHexPalette(palette),
		});
		indices.forEach((index, i) => {
			context.fillStyle = palette[index];
			context.fillRect(i % side, Math.floor(i / side), 1, 1);
		});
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
