# wiki-follow

Opens the wiki page named under the cursor. Built for a
[clwiki](https://github.com/chrismo/clwiki) `wikirep/`: a flat directory of
`PageName.txt` files that refer to each other by bare name, with no link syntax.

## Install

```
https://github.com/chrismo/fresh-plugins#wiki-follow
```

via `Package: Install from URL` in the command palette.

## Use

Put the cursor on a page name, or just past its end, and run
**Wiki: Follow Link** from the palette. `FuzzyAndFixed` opens
`FuzzyAndFixed.txt` from the same directory as the current file.

If there's no such page the status bar says so. Nothing is created.

Outside `.txt` files the command runs fresh's own **Go to Definition**
(`lsp_goto_definition`), so one key can do both jobs.

**Wiki: Back** returns to the last link you followed, in one step however much
you've moved around since. Each further press goes back one more link. With
none left, or outside `.txt` files, it runs fresh's `navigate_back`, which
steps through cursor positions instead. The trail is lost when fresh quits.

A name is any run of letters, digits and underscores, and it's a link if the
page exists. That is looser than clwiki, which only links names matching its
WikiWord pattern, so pages like `CSharpYield` can be followed here though the
site doesn't link them. Case has to match, even on macOS.

### Binding a key

A plugin can't ship keybindings, so add them to the `keybindings` array in
`~/.config/fresh/config.json`:

```json
{"key": "F3", "modifiers": [], "action": "wiki_follow", "when": "normal"},
{"key": "F3", "modifiers": ["shift"], "action": "wiki_back", "when": "normal"}
```

These replace Find Next and Find Previous on those keys. Any free keys work.

The built-in action itself can't be extended: `pre_command` is in the plugin
types, but in 0.5.13 it never fires. So Go to Definition from the menu, or from
a key still bound to `lsp_goto_definition`, won't follow wiki names.

## Layout

```
wiki-follow.ts        everything that touches editor.*
lib/word.ts           word and line/column at a byte offset; pure
test/word.test.mjs
```

```sh
node --test wiki-follow/test/word.test.mjs
```
