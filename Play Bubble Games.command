#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url="http://localhost:3000"
if curl -fsS "$url" 2>/dev/null | grep -q 'Bubble Games'; then
  open "$url"
  exit
fi
if [[ ! -d node_modules ]]; then
  npm ci || exit 1
fi
( sleep 1; open "$url" ) &
exec node server.cjs
