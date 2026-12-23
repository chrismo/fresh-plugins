# follow-file

Opens the text file named under the cursor, then takes you back. For folders of
notes that refer to each other by name, with or without link syntax.

## Install

```
https://github.com/chrismo/fresh-plugins#follow-file
```

via `Package: Install from URL` in the command palette.

## Use

Put the cursor on a name, or just past its end, and run **Follow File** from the
palette. It looks in the current file's folder for that name with the current
file's extension:

| In          | Cursor on                      | Opens               |
|-------------|--------------------------------|---------------------|
| `Ideas.txt` | `FuzzyAndFixed`                | `FuzzyAndFixed.txt` |
| `notes.md`  | either `micro` in `[micro](micro.md)` | `micro.md`   |
| `log.adoc`  | `back-to-it-2026`              | `back-to-it-2026.adoc` |

A name is letters, digits, underscores and inner hyphens. If the whole
hyphenated name has no file, the single word under the cursor is tried. Case has
to match, even on macOS. When there's no such file the status bar says so, and
nothing is created.

This works in `.txt`, `.md` and `.adoc` files. In any other file the command
runs fresh's own **Go to Definition** (`lsp_goto_definition`), so one key can do
both jobs.

**Follow Back** returns to where you last followed from, in one step however
much you've moved around since. Each further press goes back one more, and with
none left it stays put. The trail is lost when fresh quits. For stepping back
through cursor positions instead, fresh has `navigate_back`.

### Binding keys

A plugin can't ship keybindings, so add them to the `keybindings` array in
`~/.config/fresh/config.json`:

```json
{"key": "F3", "modifiers": [], "action": "follow_file", "when": "normal"},
{"key": "F3", "modifiers": ["shift"], "action": "follow_back", "when": "normal"}
```

These replace Find Next and Find Previous on those keys. Any free keys work.

The built-in Go to Definition can't be extended instead: `pre_command` is in the
plugin types, but in 0.5.13 it never fires.

## Layout

```
follow-file.ts        everything that touches editor.*
lib/name.ts           names and line/column at a byte offset; pure
test/name.test.mjs
```

```sh
node --test follow-file/test/name.test.mjs
```
