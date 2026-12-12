#!/bin/zsh
set -e
cd "$(dirname "$0")"
export PATH="$PWD/.tools/bin:$PATH"
if [[ -x .tools/bin/mongod ]] && grep -q '^MONGODB_URI=mongodb://127.0.0.1:27017/phishguard$' server/.env && ! nc -z 127.0.0.1 27017; then
  mkdir -p .tools/data
  .tools/bin/mongod --bind_ip 127.0.0.1 --dbpath "$PWD/.tools/data" --logpath "$PWD/.tools/mongo.log" --fork
fi
npm run dev
