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
 curl -fsSL --max-time 45 "${root}?v=e60eb9d&layout=studio&light=gold" -o mez/live.html && cmp -s mez/live.html publish/index.html && break
 sleep 4
done
cmp mez/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=e60eb9d" -o mez/live-preview.jpg
cmp mez/live-preview.jpg publish/preview.jpg
shasum -a 256 mez/live.html mez/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=e60eb9d" >mez/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=e60eb9d" >mez/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 mez/public-phones.log;tail -3 mez/public-navigation.log
date -u
