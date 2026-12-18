set -e
env/bin/python architecture.py
bash build.sh
env/bin/python draw.py
node validate.cjs
node zoom.cjs
node ktest.cjs
node kpreview.cjs
