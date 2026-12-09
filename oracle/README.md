# Oracle

`verify_gdd.py` is the independent second implementation of the game maths (architecture/07 §3). Python 3 standard library only.

- `python3 -I oracle/verify_gdd.py` runs the 76 GDD checks (exit code 0 = all pass, about 40 s).
- `--emit DIR` also writes JSON fixtures for the TypeScript engine; `--emit-only DIR` writes them and skips the checks.

Fixtures are computed by brute force (enumeration, first-step analysis, stdlib `hmac`), never by porting engine code. The engine's tests must reproduce them exactly.

Moved here from the design pack (`design/verify/verify_gdd.py`, 9 Dec 2026). Changes: fixture emission; `pa_accept` lifted to module level; the parser accepts ASCII digits only (Python's `str.isdigit()` also accepts other scripts' digits, which the in-app keypad never produces). This copy is now the canonical one.
