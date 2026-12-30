# csv-column-count

Counts CSV fields per line: commas outside double quotes separate fields,
doubled quotes inside a quoted section are literal, an empty line has one
field. Node 22, standard library only.

Run: `node main.ts` — reads the first `*.in` in `MAKEFUN_INPUT_DIR`
(default `/input`) and writes the same-named `*.out` in
`MAKEFUN_OUTPUT_DIR` (default `/output`); with no `.in` file, stdin to
stdout.
