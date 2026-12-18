set -e
sha=$(git -C publish rev-parse HEAD)
root='https://menny1337.github.io/apartment-layouts/'
for i in {1..20};do
 current=$(gh api repos/Menny1337/apartment-layouts/pages/builds/latest --jq '[.status,.commit]|join(" ")')
 echo "$current"
 if [[ "$current" == "built $sha" ]];then break;fi
 sleep 4
done
for i in {1..5};do
 curl -fsSL --max-time 45 "${root}?v=45e8fdc&layout=studio&light=gold" -o outlook/live.html && cmp -s outlook/live.html publish/index.html && break
 sleep 4
done
cmp outlook/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=45e8fdc" -o outlook/live-preview.jpg
cmp outlook/live-preview.jpg publish/preview.jpg
shasum -a 256 outlook/live.html outlook/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=45e8fdc" >outlook/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=45e8fdc" >outlook/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 outlook/public-phones.log;tail -3 outlook/public-navigation.log
date -u
