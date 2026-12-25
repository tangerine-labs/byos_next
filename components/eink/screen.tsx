import React, { type ReactNode } from "react";
import { PreSatori } from "@/utils/pre-satori";

/**
 * Replace function components with the host elements they return.
 *
 * PreSatori walks the element tree to apply fonts and resets, but it cannot see
 * inside `<Component/>`, whose text would silently lose its font. Expanding
 * first lets us write ordinary JSX. Consequence: design-system components must
 * be pure functions of their props, with no hooks, context, or async.
 */
export function expandComponents(node: ReactNode): ReactNode {
	// Children.map (not Array.map) so expanded lists keep stable keys.
	if (Array.isArray(node)) return React.Children.map(node, expandComponents);
	if (!React.isValidElement<{ children?: ReactNode }>(node)) return node;

	if (node.type === React.Fragment) {
		return expandComponents(node.props.children);
	}
	if (typeof node.type === "function") {
		const render = node.type as (props: unknown) => ReactNode;
		return expandComponents(render(node.props));
	}
	if (node.props.children === undefined) return node;
	return React.cloneElement(node, {
		children: expandComponents(node.props.children),
	});
}

/** Root of every e-ink screen. `doubling` matches `doubleSizeForSharperText`. */
export function Screen({
	width,
	height,
	doubling = true,
	children,
}: {
	width: number;
	height: number;
	doubling?: boolean;
	children: ReactNode;
}) {
	return (
		<PreSatori useDoubling={doubling} width={width} height={height}>
			{expandComponents(children)}
		</PreSatori>
	);
}
