import { useCallback, useEffect, useRef } from "react";
import type { KeyBinding } from "@opentui/core";
import { StatusBar } from "./status-bar";
import { CommandMenu } from "./command-menu";
import { useCommandMenu } from "./command-menu/use-command-menu";
import type { Command as CmdType, CommandContext } from "./command-menu/types";

export const TEXTAREA_KEY_BINDINGS: KeyBinding[] = [
    { name: "return", action: "submit" },
    { name: "enter", action: "submit" },
    { name: "return", shift: true, action: "newline" },
    { name: "enter", shift: true, action: "newline" },
];

type Props = {
    onSubmit: (text: string) => void;
    disabled?: boolean;
    onExit?: () => void;
};

export function InputBar({ onSubmit, disabled = false, onExit }: Props) {
    const {
        showCommandMenu,
        commandQuery,
        textValue,
        selectedIndex,
        scrollRef,
        filteredCommands,
        handleContentChange,
        closeCommandMenu,
        resolveCommand,
        setSelectedIndex,
    } = useCommandMenu();

    const textareaRef = useRef<any>(null);
    const onSubmitRef = useRef<() => void>(() => {});

    const readTextValue = useCallback(() => {
        const bufferText = textareaRef.current?.editBuffer?.getText?.();
        return typeof bufferText === "string" ? bufferText : textValue;
    }, [textValue]);

    const exitApp = useCallback(() => {
        onExit?.();
    }, [onExit]);

    const runCommand = useCallback(
        (command: CmdType | undefined) => {
            if (!command) return;

            try {
                textareaRef.current?.setText?.("");
            } catch (err) {}

            if (command.action) {
                const ctx: CommandContext = { exit: exitApp };
                command.action(ctx);
            }
        },
        [exitApp],
    );

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        textarea.onSubmit = () => {
            onSubmitRef.current();
        };
    }, []);

    useEffect(() => {
        onSubmitRef.current = () => {
            if (disabled) return;

            if (showCommandMenu) {
                const command = resolveCommand(selectedIndex);
                if (command) {
                    runCommand(command);
                    return;
                }
            }

            onSubmit(readTextValue());
            handleContentChange("");
        };
    }, [disabled, showCommandMenu, selectedIndex, resolveCommand, runCommand, readTextValue, handleContentChange, onSubmit]);

    return (
        <box width="100%" alignItems="center" alignSelf="stretch">
            <box border={["left"]} borderColor="cyan" width="100%" flexShrink={0}>
                <box
                    position="relative"
                    justifyContent="flex-start"
                    paddingX={2}
                    paddingY={1}
                    backgroundColor="#1A1A24"
                    width="100%"
                    gap={1}
                    flexShrink={0}
                >
                    <CommandMenu
                        query={commandQuery}
                        selectedIndex={selectedIndex}
                        scrollRef={scrollRef}
                        show={showCommandMenu}
                        onSelect={(i) => setSelectedIndex(i)}
                        onExecute={(i) => runCommand(resolveCommand(i))}
                    />

                    <textarea
                        ref={textareaRef}
                        focused={!disabled}
                        onContentChange={() => {
                            handleContentChange(readTextValue());
                        }}
                        onKeyDown={(e) => {
                            const ev: any = e;
                            const key = String(ev.key || "");

                            if (key === "Escape") {
                                ev.preventDefault?.();
                                closeCommandMenu();
                                return;
                            }

                            if (key === "ArrowDown" || key === "Down" || key === "down") {
                                if (!showCommandMenu) return;
                                ev.preventDefault?.();
                                setSelectedIndex((prev: number) => {
                                    if (filteredCommands.length === 0) return prev;
                                    const nextIndex = Math.min(filteredCommands.length - 1, prev + 1);
                                    const scrollbox: any = scrollRef.current;
                                    if (scrollbox) {
                                        const viewportHeight = scrollbox.viewport?.height ?? scrollbox.height ?? 0;
                                        const visibleEnd = (scrollbox.scrollTop ?? 0) + (viewportHeight - 1);
                                        if (nextIndex > visibleEnd) {
                                            scrollbox.scrollTo(nextIndex - viewportHeight + 1);
                                        }
                                    }
                                    return nextIndex;
                                });
                                return;
                            }

                            if (key === "ArrowUp" || key === "Up" || key === "up") {
                                if (!showCommandMenu) return;
                                ev.preventDefault?.();
                                setSelectedIndex((prev: number) => {
                                    const nextIndex = Math.max(0, prev - 1);
                                    const scrollbox: any = scrollRef.current;
                                    if (scrollbox && nextIndex < (scrollbox.scrollTop ?? 0)) {
                                        scrollbox.scrollTo(nextIndex);
                                    }
                                    return nextIndex;
                                });
                                return;
                            }
                        }}
                        placeholder={`Ask anything... "Fix a bug in the database"`}
                        width="100%"
                        flexGrow={1}
                        flexShrink={0}
                        overflow="scroll"
                        keyBindings={TEXTAREA_KEY_BINDINGS}
                    />
                    <StatusBar />
                </box>
            </box>
        </box>
    );
}
