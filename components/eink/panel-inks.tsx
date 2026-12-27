import type { ReactNode } from "react";
import { useId } from "react";
import { type PanelLight, panelFilterMatrices } from "./panel";

/** Repaints pure inks with the colours measured on the real panel. */
export function PanelInks({
	light = "evening",
	className,
	children,
}: {
	light?: PanelLight;
	className?: string;
	children: ReactNode;
}) {
	const id = `panel${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const { single, pairs } = panelFilterMatrices(light);
	return (
		<div className={className} style={{ filter: `url(#${id})` }}>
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
