set -e
../env/bin/python web.py --preview "$@"
../env/bin/python -c 'import sys;sys.path.insert(0,"iphone-pass");from ios import prepare;prepare()'
xcrun simctl openurl "$(cat iphone-pass/sid)" "http://127.0.0.1:49198/meter.html?layout=original&light=gold&n=$(date +%s)#walk"
