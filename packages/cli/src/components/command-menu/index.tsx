import React, { useRef, useState } from "react";
import { TextAttributes, type ScrollBoxRenderable } from "@opentui/core";
import { COMMANDS } from "./commands";
import { useCommandMenu } from "./use-command-menu";
import { getFilteredCommands } from "./filter-commands";
import type { Command } from "./types";

const MAX_VISIBLE_ITEMS = 8;

type CommandMenuProps = Partial<{
	query: string;
	selectedIndex: number;
	scrollRef: React.RefObject<ScrollBoxRenderable | null>;
	onSelect: (index: number) => void;
	onExecute: (index: number) => void;
	show: boolean;
}>;

const COMMAND_COL_WIDTH = Math.max(...COMMANDS.map((cmd) => cmd.name.length)) + 4;

export function CommandMenu(props: CommandMenuProps) {
	// if no props provided, use the internal hook which mirrors the tutorial
	const hasExternalProps = props.query !== undefined || props.onSelect !== undefined || props.onExecute !== undefined || props.show !== undefined;

	if (!hasExternalProps) {
		const {
			showCommandMenu,
			filteredCommands,
			selectedIndex,
			scrollRef,
			setSelectedIndex,
			resolveCommand,
		} = useCommandMenu();

		if (!showCommandMenu) return null;

		const visibleHeight = Math.min(filteredCommands.length, MAX_VISIBLE_ITEMS);

		if (filteredCommands.length === 0) {
			return (
				<box position="absolute" bottom="100%" left={0} width="100%" paddingX={1}>
					<text attributes={TextAttributes.DIM}>No matching commands</text>
				</box>
			);
		}

		return (
			<box position="absolute" bottom="100%" left={0} width="100%" zIndex={10}>
				<scrollbox ref={scrollRef as any} height={visibleHeight}>
					{filteredCommands.map((cmd, i) => {
						const isSelected = i === selectedIndex;
						return (
							<box
								key={cmd.value}
								flexDirection="row"
								paddingX={1}
								height={1}
								overflow="hidden"
								backgroundColor={isSelected ? "#89B4FA" : undefined}
								onMouseMove={() => setSelectedIndex(i)}
								onMouseDown={() => {
									const resolved = resolveCommand(i);
									resolved?.action?.({ exit: () => {} });
								}}
							>
								<box width={COMMAND_COL_WIDTH} flexShrink={0}>
									<text selectable={false} fg={isSelected ? "black" : "white"}>{`/${cmd.name}`}</text>
								</box>
								<box flexGrow={1} flexShrink={0} overflow="hidden">
									<text selectable={false} fg={isSelected ? "black" : "gray"}>{`/${cmd.description}`}</text>
								</box>
							</box>
						);
					})}
				</scrollbox>
			</box>
		);
	}

	// External-props flow
	const [internalQuery] = useState<string>(props.query ?? "");
	const [internalSelected] = useState<number>(props.selectedIndex ?? 0);
	const scrollRef = props.scrollRef ?? useRef<ScrollBoxRenderable | null>(null);

	const query = props.query ?? internalQuery;
	const selectedIndex = props.selectedIndex ?? internalSelected;
	const onSelect = props.onSelect ?? (() => {});
	const onExecute = props.onExecute ?? (() => {});
	const show = props.show ?? (typeof query === "string" ? query.length > 0 : true);

	if (!show) return null;

	const filtered = getFilteredCommands(query);
	const visibleHeight = Math.min(filtered.length, MAX_VISIBLE_ITEMS);

	if (filtered.length === 0) {
		return (
			<box position="absolute" bottom="100%" left={0} width="100%" paddingX={1}>
				<text attributes={TextAttributes.DIM}>No matching commands</text>
			</box>
		);
	}

	return (
		<box position="absolute" bottom="100%" left={0} width="100%" zIndex={10}>
			<scrollbox ref={scrollRef as any} height={visibleHeight}>
				{filtered.map((cmd: Command, i: number) => {
					const isSelected = i === selectedIndex;
					return (
						<box
							key={cmd.value}
							flexDirection="row"
							paddingX={1}
							height={1}
							overflow="hidden"
							backgroundColor={isSelected ? "#89B4FA" : undefined}
							onMouseMove={() => onSelect(i)}
							onMouseDown={() => onExecute(i)}
						>
							<box width={COMMAND_COL_WIDTH} flexShrink={0}>
								<text selectable={false} fg={isSelected ? "black" : "white"}>{`/${cmd.name}`}</text>
							</box>
							<box flexGrow={1} flexShrink={0} overflow="hidden">
								<text selectable={false} fg={isSelected ? "black" : "gray"}>{`/${cmd.description}`}</text>
							</box>
						</box>
					);
				})}
			</scrollbox>
		</box>
	);
}

// fallback function to avoid importing getFilteredCommands at top-level twice

