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
 curl -fsSL --max-time 45 "${root}?v=abe0df0&layout=studio&light=gold" -o furniture-pass/live.html && cmp -s furniture-pass/live.html publish/index.html && break
 sleep 4
done
cmp furniture-pass/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=abe0df0" -o furniture-pass/live-preview.jpg
cmp furniture-pass/live-preview.jpg publish/preview.jpg
shasum -a 256 furniture-pass/live.html furniture-pass/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=abe0df0" >furniture-pass/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=abe0df0" >furniture-pass/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 furniture-pass/public-phones.log;tail -3 furniture-pass/public-navigation.log
date -u
