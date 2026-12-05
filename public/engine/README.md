# Stockfish engine

`stockfish-19-lite-single.js` / `.wasm` are the single-threaded "lite" WebAssembly build of
[Stockfish 19](https://stockfishchess.org/) from the [stockfish.js](https://github.com/nmrugg/stockfish.js)
npm package (v19.0.1). Stockfish is free software licensed under the GNU GPL v3 (see `COPYING.txt`);
its source code is available at https://github.com/official-stockfish/Stockfish and
https://github.com/nmrugg/stockfish.js.

The engine runs in a Web Worker in the visitor's browser. No server is involved.
