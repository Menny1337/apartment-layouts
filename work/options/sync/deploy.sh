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
 curl -fsSL --max-time 45 "${root}?v=f43fd23&layout=studio&light=gold" -o sync/live.html && cmp -s sync/live.html publish/index.html && break
 sleep 4
done
cmp sync/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=f43fd23" -o sync/live-preview.jpg
cmp sync/live-preview.jpg publish/preview.jpg
shasum -a 256 sync/live.html sync/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=f43fd23" >sync/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=f43fd23" >sync/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 sync/public-phones.log;tail -3 sync/public-navigation.log
date -u
