set -e
cd iphone-pass
xcodebuild test -scheme WalkQA -project WalkQA.xcodeproj -destination "platform=iOS Simulator,id=$(cat sid)" -derivedDataPath build -parallel-testing-enabled NO > "$1".log 2>&1 || { grep -E 'error:|failed|failure|METER|Fatal' "$1".log|tail -10|cut -c1-280; exit 1; }
grep 'METER\|TEST SUCCEEDED' "$1".log|tail -8|cut -c1-260
