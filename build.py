"""Build the apartment from a fresh checkout. No network or Git writes."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parent
src = root / "work" / "options"
page = src / "testsite" / "Apartment.html"
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--gallery", action="store_true", help="regenerate tracked gallery views with Chrome")
cli.add_argument("--test", action="store_true", help="run offline Chrome tests")
cli.add_argument("--export", action="store_true", help="export and validate seven GLB models with Chrome")
mode = cli.add_mutually_exclusive_group()
mode.add_argument("--check", action="store_true", help="compare the build with the published index")
mode.add_argument("--update", action="store_true", help="replace index.html locally after successful build")
args = cli.parse_args()

def run(*cmd):
    subprocess.run(cmd, cwd=src, check=True)

if args.gallery or args.test:
    run(sys.executable, "web.py", "--preview", "--inspect")
    if args.test:
        run("node", "seals/test.cjs")
        run("node", "sofa-test.cjs")
        run("node", "verify_body.cjs")
    if args.gallery:
        run("node", "sync/shots.cjs")
run(sys.executable, "web.py", "--preview")
data = page.read_bytes()
if b"window.walkTest" in data or b"data-existing" not in data:
    sys.exit("Unexpected build. Check work/options/web.py")
if args.test:
    (src / "lighting").mkdir(exist_ok=True)
    run("node", "release.cjs")
    run("node", "verify_light.cjs")
if args.export:
    run("node", "seals/export.cjs")
    run("node", "seals/check.cjs")
    models = list((src / "seals").glob("*.glb"))
    if len(models) != 7:
        sys.exit("Expected seven GLB exports")
    (root / "outputs").mkdir(exist_ok=True)
    for model in models:
        shutil.copyfile(model, root / "outputs" / model.name)
index = root / "index.html"
if args.check and index.read_bytes() != data:
    sys.exit("Build differs from index.html. Review changes before using --update.")
if args.update:
    shutil.copyfile(page, index)
print("Built", page, len(data), "bytes")
