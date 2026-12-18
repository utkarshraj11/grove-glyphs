# Grove Glyphs

Icons for developer tools, drawn in characters. Every icon is a real SVG and also plain text, so it works on a website, in a README and in a terminal.

**[Browse and copy the icons →](https://utkarshraj11.github.io/grove-glyphs/)**

![Sixty of the icons in colour on a dark page](docs/overview.png)

```
          * o % % o *
      * @ @ @ @ @ @ @ @ *
    o @ @ @ @ @ @ @ @ @ @ o
  x @ # o @ @ @ @ @ @ o # @ x
  @ @ o           +     o @ @
x @ @ o                 o @ @ x
# @ @                     @ @ #
@ @ @                     @ @ @
@ @ @                     @ @ @
# @ @                     @ @ #
o @ @ %                 % @ @ o
+ @ x # # x         x # @ @ @ +
  % @ + # @         @ @ @ @ %
    # %             @ @ @ #
      # @ @         @ @ %
        * %         % *
```

There are 68 so far: 54 tools, and 14 originals for ideas that have no logo, like microservices (one orange, many segments) and a database (a stack of records).

## Use one

**On the website:** pick an icon, then copy it as SVG or plain text. You can also give it your own SVG and it's redrawn in the same characters, without leaving your browser.

**As a package:** it isn't on npm yet. Until it is, clone this repo and run `pnpm install && pnpm build`. That gives you:

```tsx
import { Docker } from 'grove-glyphs/react';

<Docker />                              // 24px, takes the text colour
<Docker size={48} tone="dark" />        // Docker's blue, tuned for a dark page
<Docker size={96} title="Docker" />     // read aloud by screen readers
```

```js
import { docker, toSvg, toText } from 'grove-glyphs';

toSvg(docker, { size: 48, color: docker.color.light });
toText(docker, { cut: 12 });
```

```sh
node dist/cli.js docker              # print it, in colour
node dist/cli.js docker --cut 12     # smaller: 24, 16 or 12 characters across
node dist/cli.js docker --svg > docker.svg
node dist/cli.js list
```

Plain files are in `dist/svg/`, named `docker-24.svg`, `docker-16.svg` and `docker-12.svg`.

## Three sizes

Shrinking a detailed drawing turns it to mush, so each icon is drawn three times. The React component picks for you.

| Drawing | Best at | |
|---|---|---|
| 24 characters | 69px and up | outlined, and lit from the upper left |
| 16 characters | 37 to 68px | shading only |
| 12 characters | up to 36px | three heavy characters: `+ o @` |

All of it is made from thirteen characters: `. : + * x o % # @` for shade and `/ \ | -` for outlines.

## Fix or add an icon

An icon is a text file. Open `icons/docker.txt`, change some characters, and run `pnpm test`. It will tell you if a row is too long or a character isn't one of the thirteen.

To add a tool, list it in `tools/sources.ts` (from Simple Icons or Devicon) or draw it in `tools/originals.ts`, then:

```sh
pnpm draft          # draws whatever is missing from icons/
pnpm sheet          # sheet.html: every icon at every size, to check by eye
```

`pnpm draft` never touches a file that exists, so corrections are safe. To start one over, name it: `pnpm draft docker`.

## Work on it

You need Node 22.18 or newer and [pnpm](https://pnpm.io).

| Command | |
|---|---|
| `pnpm dev` | the website, live |
| `pnpm test` | checks the engine, every icon, the React components and the CLI |
| `pnpm build` | the package, into `dist/` |
| `pnpm build:site` | the website, into `dist-site/` |

| Path | |
|---|---|
| `icons/` | the icons, as text |
| `src/characters.ts` | the thirteen characters, as strokes |
| `src/trace.ts` | shapes in, characters out |
| `src/draw.ts` | characters in, SVG out |
| `tools/` | drafting icons and generating code |
| `site/` | the website |

To publish: remove `"private": true` from `package.json`. The website then starts offering the React and terminal versions too.

## Licence

The code and the Concepts icons are [MIT](LICENSE). The tool logos belong to their owners, who haven't endorsed this project, and are redrawn here only to name the tool. [TRADEMARKS.md](TRADEMARKS.md) lists where each came from and its brand rules. If one is yours and you want it changed or removed, [open an issue](https://github.com/utkarshraj11/grove-glyphs/issues).
