set -e
../env/bin/python web.py --preview
../env/bin/python web.py
cmp testsite/Apartment.html ../../outputs/Apartment.html
if grep -q window.walkTest testsite/Apartment.html; then exit 1;fi
node release.cjs >seals/release.log 2>&1 & rpid=$!
node verify_light.cjs >seals/verify_light.log 2>&1 & vpid=$!
node seals/export.cjs >seals/export.log 2>&1
node seals/check.cjs
wait $rpid;wait $vpid
tail -4 seals/verify_light.log;tail -1 seals/release.log
cp seals/Apartment.glb ../../outputs/;cp seals/{Walnut*,Studio*}.glb ../../Redesign/
git -C publish fetch origin;test "$(git -C publish rev-parse HEAD)" = "$(git -C publish rev-parse origin/main)"
test -z "$(git -C publish status --porcelain)"
cmp publish/index.html seals/old/index.html
cp testsite/Apartment.html publish/index.html; cd publish; git add -- index.html; git -c user.name=Menny1337 -c user.email=3127778+Menny1337@users.noreply.github.com commit -m 'Match interior door casings and seals and detail the walk-in closet pocket frame' -- index.html;git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main;git status -sb;new=$(git rev-parse --short HEAD);cd ..;sed -e "s/f43fd23/$new/g" -e 's#sync/#seals/#g' sync/deploy.sh >seals/deploy.sh;bash seals/deploy.sh >seals/deploy.log 2>&1;tail -c 440 seals/deploy.log
