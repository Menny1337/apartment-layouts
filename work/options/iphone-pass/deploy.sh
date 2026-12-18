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
 curl -fsSL --max-time 45 "${root}?v=e987e85&layout=studio&light=gold" -o iphone-pass/live.html && cmp -s iphone-pass/live.html publish/index.html && break
 sleep 4
done
cmp iphone-pass/live.html publish/index.html
curl -fsSL --max-time 30 "${root}preview.jpg" -o iphone-pass/live-preview.jpg
cmp iphone-pass/live-preview.jpg publish/preview.jpg
shasum -a 256 iphone-pass/live.html iphone-pass/live-preview.jpg
date -u
xcrun simctl openurl "$(cat iphone-pass/sid)" "${root}?v=e987e85&layout=studio&light=gold#walk"
node iphone-pass/handset.cjs "${root}?v=e987e85" >iphone-pass/public-phones.log 2>&1 &
audio=$!
node release.cjs "${root}?v=e987e85" >iphone-pass/public-navigation.log 2>&1 &
navigation=$!
wait "$audio"
wait "$navigation"
tail -5 iphone-pass/public-phones.log;tail -3 iphone-pass/public-navigation.log
date -u
