import { color, fontSize, type Px, size, space, stroke } from "./tokens";

/** Calendar → colour key. Swatches are outlined so yellow holds on white. */
export function Legend({
	items,
	px,
}: {
	items: { name: string; color: string }[];
	px: Px;
}) {
	return (
		<div
			className="flex flex-col"
			style={{ marginTop: px(space["5xl"]), gap: px(space.lg) }}
		>
			{items.map((item, i) => (
				<div
					key={`${i}-${item.name}`}
					className="flex items-center"
					style={{ gap: px(space.lg) }}
				>
					<div
						style={{
							width: px(size.swatch),
							height: px(size.swatch),
							backgroundColor: item.color,
							border: `${px(stroke.thin)}px solid ${color.rule}`,
							boxSizing: "border-box",
							flexShrink: 0,
						}}
					/>
					<span
						className="font-inter leading-tight"
						style={{
							fontSize: px(fontSize.legend),
							color: color.text,
							display: "-webkit-box",
							WebkitLineClamp: 2,
							WebkitBoxOrient: "vertical",
							overflow: "hidden",
						}}
					>
						{item.name}
					</span>
				</div>
			))}
		</div>
	);
}
