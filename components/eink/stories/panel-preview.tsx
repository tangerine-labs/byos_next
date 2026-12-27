import type { ReactNode } from "react";
import { matColor, PanelInks, type PanelLight } from "..";

export type PreviewMode = "file" | PanelLight;

/**
 * A 1600×1200 screen, scaled down. "file" shows the hex values we send;
 * the other modes show the panel in its frame.
 */
export function PanelPreview({
	mode = "evening",
	width = 1000,
	children,
}: {
	mode?: PreviewMode;
	/** Outer width in px, mat included. */
	width?: number;
	children: ReactNode;
}) {
	const framed = mode !== "file";
	const mat = framed ? Math.round(width * 0.09) : 0;
	const inner = width - mat * 2;
	const screen = (
		<div style={{ width: inner, height: inner * 0.75, overflow: "hidden" }}>
			<div
				style={{
					width: 1600,
					height: 1200,
					background: "#fff",
					transform: `scale(${inner / 1600})`,
					transformOrigin: "top left",
				}}
			>
				{children}
			</div>
		</div>
	);
	if (!framed) return screen;
	return (
		<div
			style={{
				boxSizing: "border-box",
				width,
				padding: mat,
				background: mode === "daylight" ? "#F6EFE4" : matColor,
				boxShadow: "inset 0 0 0 1px #0002, 0 6px 24px #0004",
			}}
		>
			<div style={{ boxShadow: "0 0 0 2px #fff8, 0 -2px 4px 2px #0003" }}>
				<PanelInks light={mode}>{screen}</PanelInks>
			</div>
		</div>
	);
}
