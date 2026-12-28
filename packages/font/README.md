# Shipcons Display and Shipcons Text

| | Display | Text |
| --- | --- | --- |
| For | headlines, from about 24px | paragraphs and controls |
| Weight | 300 to 800 | 100 to 900 |
| `ROND` roundness | 0 to 100 | 0 to 100 |
| `opsz` optical size | none | 9 to 32 |
| Scripts | Latin | Latin, Vietnamese, Cyrillic |
| Origin | original drawing | adapted from Allo by Josh Puckett, which began from Inter |

## Build

Python 3.11 or newer.

```bash
python -m venv .venv
.venv/bin/pip install -r requirements.txt     # Windows: .venv\Scripts\pip
node display/masters.mjs && .venv/bin/python display/build.py
```

The text family is built from the Allo source archive with `text/build.py` (`masters`, `variable`, `web`, `obliques`).

SIL Open Font License 1.1, see [OFL.txt](OFL.txt). You may not sell the files on their own.
