/** Browser stand-in for lib/fonts: only what PreSatori needs. */
export const extractFontFamily = (className?: string): string =>
	className
		?.split(" ")
		.find((name) => name.startsWith("font-"))
		?.replace("font-", "") || "blockkie";
