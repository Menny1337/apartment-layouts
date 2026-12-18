set -e
../env/bin/python web.py --preview
../env/bin/python web.py
cmp testsite/Apartment.html ../../outputs/Apartment.html
if grep -q window.walkTest testsite/Apartment.html; then exit 1;fi
node release.cjs >jamb/release.log 2>&1 & rpid=$!
node verify_light.cjs >jamb/verify_light.log 2>&1 & vpid=$!
node jamb/export.cjs >jamb/export.log 2>&1
node jamb/check.cjs
wait $rpid;wait $vpid
tail -4 jamb/verify_light.log;tail -1 jamb/release.log
cp jamb/Apartment.glb ../../outputs/;cp jamb/{Walnut*,Studio*}.glb ../../Redesign/
git -C publish fetch origin;test "$(git -C publish rev-parse HEAD)" = "$(git -C publish rev-parse origin/main)"
test -z "$(git -C publish status --porcelain)"
cmp publish/index.html jamb/old/index.html
cp testsite/Apartment.html publish/index.html; cd publish; git add -- index.html; git -c user.name=Menny1337 -c user.email=3127778+Menny1337@users.noreply.github.com commit -m 'Refine Room 2 door seal, hall trim and clear mezuzah placement' -- index.html;git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main;git status -sb;new=$(git rev-parse --short HEAD);cd ..;sed -e "s/f43fd23/$new/g" -e 's#sync/#jamb/#g' sync/deploy.sh >jamb/deploy.sh;bash jamb/deploy.sh >jamb/deploy.log 2>&1;tail -c 440 jamb/deploy.log
