import type { Profile } from "./profile-schema";

export interface ExampleFileEntry {
  project: string;
  topic: string;
  path: string;
  earlier: string;
  current: string;
  kind: "Memory" | "Skills" | "Context";
  hash: `#example-${string}`;
}

export function exampleFiles(starlab: Profile["starlab"]): ExampleFileEntry[] {
  return starlab.workspaces.flatMap(({ examples }) =>
    examples.map((file) => ({
      ...file,
      hash: `#example-${file.path.replace(".md", "").replace("/", "-")}`,
    })),
  );
}
