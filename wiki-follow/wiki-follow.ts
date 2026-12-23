import { lineColumn, wordAt } from "./lib/word.ts";

const PAGE_EXT = ".txt";

const followedLinks: { path: string; line: number; column: number }[] = [];

registerHandler("wiki_follow", async function () {
  try {
    const id = editor.getActiveBufferId();
    const path = editor.getBufferPath(id);
    if (!path.endsWith(PAGE_EXT)) {
      editor.executeAction("lsp_goto_definition");
      return;
    }
    const cursor = editor.getPrimaryCursor();
    if (!cursor) {
      editor.setStatus("Wiki: no cursor");
      return;
    }

    const text = await editor.getBufferText(id);
    const bytes = (s: string) => editor.utf8ByteLength(s);
    const name = wordAt(text, cursor.position, bytes);
    if (!name) {
      editor.setStatus("Wiki: no page name under the cursor");
      return;
    }

    // Not fileExists(): on macOS it ignores case.
    const dir = editor.pathDirname(path);
    const file = name + PAGE_EXT;
    const entries = await editor.readDir(dir);
    if (!entries.some((e) => e.is_file && e.name === file)) {
      editor.setStatus("Wiki: no page named " + name);
      return;
    }
    followedLinks.push({ path, ...lineColumn(text, cursor.position, bytes) });
    editor.openFile(editor.pathJoin(dir, file));
  } catch (e) {
    // An unhandled rejection takes down the whole plugin runtime.
    editor.setStatus("Wiki follow failed: " + String(e));
  }
});

registerHandler("wiki_back", function () {
  const path = editor.getBufferPath(editor.getActiveBufferId());
  const from = path.endsWith(PAGE_EXT) ? followedLinks.pop() : undefined;
  if (from) {
    editor.openFile(from.path, from.line, from.column);
  } else {
    editor.executeAction("navigate_back");
  }
});

editor.registerCommand(
  "Wiki: Follow Link",
  "Open the page named under the cursor; outside .txt files, Go to Definition",
  "wiki_follow",
  null,
);

editor.registerCommand(
  "Wiki: Back",
  "Return to the last link followed; with none left, or outside .txt files, Navigate Back",
  "wiki_back",
  null,
);
