import { color, fontSize, type Px, size, space } from "./tokens";

/** Centred message for empty or unconfigured states. */
export function Notice({
	title,
	message,
	px,
}: {
	title: string;
	message: string;
	px: Px;
}) {
	return (
		<section className="flex items-center justify-center">
			<div
				className="flex flex-col items-center text-center"
				style={{ gap: px(space["2xl"]), maxWidth: px(size.noticeWidth) }}
			>
				<span
					className="font-inter font-bold leading-tight"
					style={{ fontSize: px(fontSize.notice), color: color.notice }}
				>
					{title}
				</span>
				<span
					className="font-inter leading-snug"
					style={{ fontSize: px(fontSize.subtitle), color: color.text }}
				>
					{message}
				</span>
			</div>
		</section>
	);
}
