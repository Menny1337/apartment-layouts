set -e
../env/bin/python web.py --preview
../env/bin/python web.py
cmp testsite/Apartment.html ../../outputs/Apartment.html
if grep -q window.walkTest testsite/Apartment.html; then exit 1;fi
node release.cjs >crystal/release.log 2>&1 & rpid=$!
node verify_light.cjs >crystal/verify_light.log 2>&1 & vpid=$!
node crystal/export.cjs >crystal/export.log 2>&1
node crystal/check.cjs
wait $rpid;wait $vpid
tail -4 crystal/verify_light.log;tail -1 crystal/release.log
cp crystal/Apartment.glb ../../outputs/;cp crystal/{Walnut*,Studio*}.glb ../../Redesign/
git -C publish fetch origin;test "$(git -C publish rev-parse HEAD)" = "$(git -C publish rev-parse origin/main)"
test -z "$(git -C publish status --porcelain)"
cmp publish/index.html crystal/index.html
cp testsite/Apartment.html publish/index.html; cd publish; git add -- index.html; git -c user.name=Menny1337 -c user.email=3127778+Menny1337@users.noreply.github.com commit -m 'Model clear mezuzah cases with photographed silver inserts and stepped interior door trim' -- index.html;git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main;git status -sb;new=$(git rev-parse --short HEAD);cd ..;sed -e "s/f43fd23/$new/g" -e 's#sync/#crystal/#g' sync/deploy.sh >crystal/deploy.sh;bash crystal/deploy.sh >crystal/deploy.log 2>&1;tail -c 440 crystal/deploy.log
