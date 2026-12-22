# Fonts

| File | Font | Used for |
| --- | --- | --- |
| `newsreader-display.woff2` | Newsreader, optical size 72, weight 380 | Large headings |
| `newsreader-text.woff2` | Newsreader, optical size 28, weight 400 | Lead paragraphs, serif lists |
| `geist.woff2` | Geist, variable weight 400 to 600 | Body text and interface |
| `geist-mono.woff2` | Geist Mono, weight 400 | Dates and technologies |
| `geist-400-static.woff2`, `geist-600-static.woff2` | Geist, fixed weights | The PDF resumes only |

The PDFs use fixed weights because Chromium embeds a variable font as drawings
(Type 3), while a fixed one is embedded as a real TrueType font.

All files contain Basic Latin, Latin-1, the Turkish letters `ĞğİıŞş` and common
punctuation. A language that needs other letters needs new subsets. They can be made
from the originals in [google/fonts](https://github.com/google/fonts) with
[fontTools](https://github.com/fonttools/fonttools) (`fonttools varLib.instancer`,
then `pyftsubset`).

Newsreader and Geist are licensed under the SIL Open Font License; see
`OFL-Newsreader.txt` and `OFL-Geist.txt`.
