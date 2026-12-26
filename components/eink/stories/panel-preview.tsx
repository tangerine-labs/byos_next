import type { ReactNode } from "react";
import { useId } from "react";
import { matColor, type PanelLight, panelFilterMatrices } from "..";

/** Repaints pure inks with the colours measured on the real panel. */
export function PanelInks({
	light = "evening",
	children,
}: {
	light?: PanelLight;
	children: ReactNode;
}) {
	const id = `panel${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const { single, pairs } = panelFilterMatrices(light);
	return (
		<div style={{ filter: `url(#${id})` }}>
			<svg
				width="0"
				height="0"
				style={{ position: "absolute" }}
				aria-hidden="true"
			>
				<filter
					id={id}
					x="0"
					y="0"
					width="1"
					height="1"
					colorInterpolationFilters="sRGB"
				>
					{/* (r, b, 0) and (g, g, 0); "darken" keeps the minimum of each. */}
					<feColorMatrix
						in="SourceGraphic"
						values="1 0 0 0 0  0 0 1 0 0  0 0 0 0 0  0 0 0 0 1"
						result="rb"
					/>
					<feColorMatrix
						in="SourceGraphic"
						values="0 1 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1"
						result="gg"
					/>
					<feBlend in="rb" in2="gg" mode="darken" />
					<feColorMatrix values={pairs} result="pairs" />
					<feColorMatrix in="SourceGraphic" values={single} result="single" />
					<feComposite
						in="single"
						in2="pairs"
						operator="arithmetic"
						k2="1"
						k3="1"
						k4="-0.5"
					/>
				</filter>
			</svg>
			{children}
		</div>
	);
}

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
