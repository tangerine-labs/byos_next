import { color, fontSize, type Px, size, space, stroke } from "./tokens";

export function ScreenHeader({
	title,
	subtitle,
	px,
}: {
	title: string;
	subtitle: string;
	px: Px;
}) {
	return (
		<header
			className="flex shrink-0 items-end justify-between"
			style={{
				height: px(size.headerHeight),
				paddingBottom: px(space.xl),
				borderBottom: `${px(stroke.heavy)}px solid ${color.rule}`,
			}}
		>
			<h1
				className="font-inter font-normal leading-none tracking-tight"
				style={{ fontSize: px(fontSize.title), textTransform: "capitalize" }}
			>
				{title}
			</h1>
			<span
				className="font-inter"
				style={{ fontSize: px(fontSize.subtitle), color: color.text }}
			>
				{subtitle}
			</span>
		</header>
	);
}
