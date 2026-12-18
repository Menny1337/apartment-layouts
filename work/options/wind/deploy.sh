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
 curl -fsSL --max-time 45 "${root}?v=42ce502&layout=studio&light=gold" -o wind/live.html && cmp -s wind/live.html publish/index.html && break
 sleep 4
done
cmp wind/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=42ce502" -o wind/live-preview.jpg
cmp wind/live-preview.jpg publish/preview.jpg
shasum -a 256 wind/live.html wind/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=42ce502" >wind/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=42ce502" >wind/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 wind/public-phones.log;tail -3 wind/public-navigation.log
date -u
