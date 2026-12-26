#!/bin/zsh -l
# Double-click on a Mac: starts Laut and opens it in Chrome.
cd "${0:A:h}"
(sleep 1; open -a "Google Chrome" http://localhost:3210 || open http://localhost:3210) &
node serve.mjs
