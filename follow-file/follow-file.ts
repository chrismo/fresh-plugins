import { lineColumn, namesAt } from "./lib/name.ts";

const EXTENSIONS = [".txt", ".md", ".adoc"];

const followed: { path: string; line: number; column: number }[] = [];

registerHandler("follow_file", async function () {
  try {
    const id = editor.getActiveBufferId();
    const path = editor.getBufferPath(id);
    const extension = EXTENSIONS.find((e) => path.endsWith(e));
    if (!extension) {
      editor.executeAction("lsp_goto_definition");
      return;
    }
    const cursor = editor.getPrimaryCursor();
    if (!cursor) {
      editor.setStatus("Follow: no cursor");
      return;
    }

    const text = await editor.getBufferText(id);
    const bytes = (s: string) => editor.utf8ByteLength(s);
    const files = namesAt(text, cursor.position, bytes).map((name) => name + extension);
    if (files.length === 0) {
      editor.setStatus("Follow: no name under the cursor");
      return;
    }

    // Not fileExists(): on macOS it ignores case.
    const dir = editor.pathDirname(path);
    const entries = await editor.readDir(dir);
    const file = files.find((f) => entries.some((e) => e.is_file && e.name === f));
    if (!file) {
      editor.setStatus("Follow: no file named " + files.join(" or "));
      return;
    }
    followed.push({ path, ...lineColumn(text, cursor.position, bytes) });
    editor.openFile(editor.pathJoin(dir, file));
  } catch (e) {
    // An unhandled rejection takes down the whole plugin runtime.
    editor.setStatus("Follow failed: " + String(e));
  }
});

registerHandler("follow_back", function () {
  const from = followed.pop();
  if (from) {
    editor.openFile(from.path, from.line, from.column);
  } else {
    editor.setStatus("Follow: nothing to go back to");
  }
});

editor.registerCommand(
  "Follow File",
  "Open the text file named under the cursor; in other kinds of file, Go to Definition",
  "follow_file",
  null,
);

editor.registerCommand(
  "Follow Back",
  "Return to where Follow File was last used",
  "follow_back",
  null,
);
