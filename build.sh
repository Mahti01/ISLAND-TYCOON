#!/bin/sh
set -eu
cd "$(dirname "$0")"
out="$PWD/island-yandex.zip"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp -R lib *.js style.css "$stage/"
sed 's@</head>@<script id="yandex-sdk" src="/sdk.js"></script></head>@' index.html > "$stage/index.html"
(cd "$stage" && zip -q -r build.zip index.html *.js style.css lib && mv build.zip "$out")
unzip -tq "$out"
