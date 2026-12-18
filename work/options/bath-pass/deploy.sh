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
 curl -fsSL --max-time 45 "${root}?v=cab5a54&layout=studio&light=gold" -o bath-pass/live.html && cmp -s bath-pass/live.html publish/index.html && break
 sleep 4
done
cmp bath-pass/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=cab5a54" -o bath-pass/live-preview.jpg
cmp bath-pass/live-preview.jpg publish/preview.jpg
shasum -a 256 bath-pass/live.html bath-pass/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=cab5a54" >bath-pass/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=cab5a54" >bath-pass/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 bath-pass/public-phones.log;tail -3 bath-pass/public-navigation.log
date -u
