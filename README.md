# Talkies · टॉकीज़

Watch a silent film, then switch on Hindi or English dialogue, effects and music without losing your place.

[Watch Talkies](https://talkies.arpitkhandelwal.com) · [Sponsor on GitHub](https://github.com/sponsors/Arpit-Khandelwal) · [Film sources and timing notes](SOURCES.md)

## Run locally

Install [Bun](https://bun.sh), then run these commands in the repository root.

```sh
bun install --frozen-lockfile
bun run build
bun start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173). The app includes the finished clips, audio and fonts. Once dependencies are installed, playback works offline without an API key. For development, use `bun run dev`.

| Film | Year | Scene |
| --- | --- | --- |
| Raja Harishchandra | 1913 | The king’s promise · 31s |
| A Trip to the Moon | 1902 | An unexpected visitor · 26s |
| The Great Train Robbery | 1903 | The signal · 28s |

Press **Space** to play or pause and **V** to switch between silent and voiced playback. The language menu changes the dub. Click any line in the full script to jump to that moment.

## How it works

The dialogue is imagined from the stories, available title cards and visible gestures. The films are too grainy for reliable lip reading. The picture retains the actors’ original movements.

The React player uses one video clock. Hindi is mixed into the MP4. A synchronized AAC track supplies English. Silent mode mutes both. Each language uses the same effects and score.

- [src](src) contains the React and TypeScript player, film catalogue and styles.
- [script.json](script.json) contains timed bilingual lines. [sound.json](sound.json) contains scene offsets, sound cues and music prompts.
- [pipeline](pipeline) contains optional offline production tools. Generating fresh audio costs ElevenLabs credits.
- [public](public) holds the pre-rendered demo assets.

## Check a change

Run `bun run typecheck` and `bun run build`. Keep `bun start` running in one terminal and run `bun run test` in another. The smoke checks use Node.js, Playwright and an installed Google Chrome. Screenshots go to the ignored `sheets/` directory.

## Credits and licensing

Built by [Arpit Khandelwal](https://x.com/arpitkhandelwa3) with Codex for the [Ambitious 100x Hackathon](https://x.com/hardeep_gambhir/status/2133578739883930106).

The [MIT licence](LICENSE) covers the project source code. Film excerpts, stills, generated audio and third-party fonts are excluded from that grant. See [SOURCES.md](SOURCES.md) for Archive designations and production notes. Check applicable media and provider terms before redistributing or reusing those assets.

[Help bring more movies to life](https://github.com/sponsors/Arpit-Khandelwal) by supporting the voices, effects and music for the next film.
