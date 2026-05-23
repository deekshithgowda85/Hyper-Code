import { createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { Header } from "./components/header";
import { InputBar } from "./components/input-bar";

let exitApp: () => void = () => {};

function App() {
  return (
    <box alignItems="center" justifyContent="center" backgroundColor="#0D0D12" height="100%" width="100%" gap={2}>
      <Header />
       <box width="100%" maxWidth={78} paddingX={2}>
        <InputBar onSubmit={() => {}} onExit={exitApp} />
       </box>
    </box>
  );
}

const renderer = await createCliRenderer({
  targetFps: 60,
  exitOnCtrlC: false,
});

exitApp = () => {
  try {
    renderer.destroy();
  } catch (err) {
    try {
      (globalThis as any).process?.exit?.(0);
    } catch (exitError) {}
  }
};

createRoot(renderer).render(<App />);
