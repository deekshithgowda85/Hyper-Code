import type { Command } from "./types";
export const COMMANDS: Command[] = [
    {
        name: "new",
        description: "Start a new conversation",
        value: "/new",
    },
    {
        name: "models",
        description: "List available models",
        value: "/models",
    },
    {
        name: "theme",
        description: "Change theme",
        value: "/theme",
    },
    {
        name: "agents",
        description: "Show available agents",
        value: "/agents",
    },
    {
        name: "sessions",
        description: "Show active sessions",
        value: "/sessions",
    },
    {
        name: "exit",
        description: "Quit the application",
        value: "/exit",
        action: (ctx) => {
            ctx.exit();
        },
    }, 
];
