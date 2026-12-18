set -e
../env/bin/python web.py --preview
../env/bin/python web.py
cmp testsite/Apartment.html ../../outputs/Apartment.html
if grep -q window.walkTest testsite/Apartment.html; then exit 1;fi
node release.cjs >switches/release.log 2>&1 & rpid=$!
node verify_light.cjs >switches/verify_light.log 2>&1 & vpid=$!
node switches/export.cjs >switches/export.log 2>&1
node switches/check-glb.cjs
wait $rpid;wait $vpid
tail -4 switches/verify_light.log;tail -1 switches/release.log
cp switches/Apartment.glb ../../outputs/;cp switches/{Walnut*,Studio*}.glb ../../Redesign/
git -C publish fetch origin;test "$(git -C publish rev-parse HEAD)" = "$(git -C publish rev-parse origin/main)"
test -z "$(git -C publish status --porcelain)"
cmp publish/index.html switches/old/index.html
cp testsite/Apartment.html publish/index.html; cd publish; git add -- index.html; git -c user.name=Menny1337 -c user.email=3127778+Menny1337@users.noreply.github.com commit -m 'Match apartment light switches to the walkthrough and separate individual lighting circuits' -- index.html;git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main;git status -sb;new=$(git rev-parse --short HEAD);cd ..;sed -e "s/f43fd23/$new/g" -e 's#sync/#switches/#g' sync/deploy.sh >switches/deploy.sh;bash switches/deploy.sh >switches/deploy.log 2>&1;tail -c 440 switches/deploy.log
