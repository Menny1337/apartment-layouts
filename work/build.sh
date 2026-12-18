set -e
env/bin/python model.py
node_modules/.bin/esbuild viewer.js --bundle --minify --outfile=app.js
env/bin/python - <<'PY'
s=open("site.html").read().replace("/*SCRIPT*/",open("app.js").read().replace("</script","<\\/script"))
open("../outputs/Apartment.html","w").write(s+'\n<!-- '+open("node_modules/three/LICENSE").read()+' -->')
PY
node check.cjs
