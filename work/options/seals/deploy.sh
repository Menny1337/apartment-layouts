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
 curl -fsSL --max-time 45 "${root}?v=e97d6ff&layout=studio&light=gold" -o seals/live.html && cmp -s seals/live.html publish/index.html && break
 sleep 4
done
cmp seals/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg?v=e97d6ff" -o seals/live-preview.jpg
cmp seals/live-preview.jpg publish/preview.jpg
shasum -a 256 seals/live.html seals/live-preview.jpg
date -u
node iphone-pass/handset.cjs "${root}?v=e97d6ff" >seals/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=e97d6ff" >seals/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 seals/public-phones.log;tail -3 seals/public-navigation.log
date -u
