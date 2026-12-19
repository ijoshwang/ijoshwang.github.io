import { AgentArt } from "./starlab-art";
import styles from "./agent-trio.module.css";

export function AgentTrio({ stop }: { stop: "bank" | "work" | "footer" }) {
  return (
    <div className={styles.trio} data-stop={stop} aria-hidden="true">
      <AgentArt id="codex" />
      <AgentArt id="gemini" />
      <AgentArt id="shopping-agent" />
    </div>
  );
}
