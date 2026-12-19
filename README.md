# Apartment layouts

[Open the walkthrough](https://menny1337.github.io/apartment-layouts/#walk)

[Original sofa](https://menny1337.github.io/apartment-layouts/?layout=original&seat=sofa&light=night&tv=1#walk) · [Walnut sofa](https://menny1337.github.io/apartment-layouts/?layout=office&seat=sofa&light=night&tv=1#walk) · [Studio sofa](https://menny1337.github.io/apartment-layouts/?layout=studio&seat=sofa&light=night&tv=1#walk). In Walk mode, select **Sofa · TV view** in the room menu. Tap the TV to cycle the picture. Use movement controls to stand up.

The editable web app lives in **work/options**. The root `index.html` is the self-contained GitHub Pages release. Edit the sources and rebuild it. Opening the existing index requires no build tools.

## Start on another computer

Install Git, Python 3.9–3.13, Node.js with npm (tested on Node 26), and Google Chrome for optional browser checks. Run these commands in a terminal.

```sh
git clone https://github.com/Menny1337/apartment-layouts.git
cd apartment-layouts
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci --prefix work
python build.py --check
python -m http.server 8000 --bind 127.0.0.1 --directory work/options/testsite
```

On Windows use `py -3.12 -m venv .venv` and `.venv\Scripts\Activate.ps1` in PowerShell for the two environment steps. Open [the local preview](http://127.0.0.1:8000/Apartment.html#walk). Stop the server with Ctrl+C. Use `python build.py` after edits and reload the preview. You can keep the server running in a second terminal.

## Where to edit

All paths below are relative to `work/options/`.

| Files | Purpose |
| --- | --- |
| original.json, office.json, studio.json | Current geometry for Original, Walnut and Studio. Dimensions are in metres. These are direct build inputs. |
| studio-media.js, details.js | Studio TV and speaker alignment, floating console, stereo cabinet and planted shelves |
| viewer.js, options.js, switch.js, web.py | Scene construction, layout controls and bundling. The Python builder assembles JS fragments and replaces specific source strings. Check these replacements when changing their surrounding code. |
| fixtures-details.js, bath-details.js, closet-details.js, details.js, furnishings.js | Trim, fixtures, cabinetry and furniture details |
| walk.js, doors-walk.js, interactives-walk.js, sound-walk.js | Navigation, collisions, moving objects and audio |
| avatar.glb, body-walk.js, verify_body.cjs | Rig, head geometry and texture atlas, facial adjustments, procedural hair, motion and mirror tests |
| walk-light.glsl, walk-light.js, walk-lens.js, panorama-walk.js, outlook-walk.js | Materials, illumination, camera effects and outdoor views |
| base.html, panel.*, walk.html, walk.css, gallery.* | UI and gallery templates |
| swatches.json, canopy.jpg, pulp-art.jpg, ../calibration/view.jpg | Embedded textures |
| sync/shots.cjs, sync/{O,A,B} | Camera positions, rendered views and corresponding JSON files |

Use a UTF-8 editor. Do not edit generated app.js or appsrc.js. The checked-in gallery lets you build without the original photos or a GPU. Regenerating it can produce different pixels across browsers and graphics hardware.

## Check and release

Run commands from the repository root with the virtual environment active.

- `python build.py --test` exercises door animation, navigation, avatar reflections and blinking, mobile layouts and lighting in Chrome. It rebuilds the production preview after the instrumented tests.
- `python build.py --gallery` refreshes the tracked gallery and rebuilds the preview. Review the changed images and poses before committing.
- `python build.py --export` generates the seven GLB variants under `outputs/`.
- `python build.py --check` compares a fresh build to the committed page byte for byte. Platform-specific JPEG encoding may affect this comparison.
- `python build.py --test --update` tests the changes and then replaces the local index. It does not push anything.

Review `git status` and stage the source changes, any refreshed gallery assets and `index.html` together. Commit and push to main to publish via GitHub Pages. Keep raw photos, videos and credentials out of this public repository.

## Earlier production tools

The repository also preserves the modeling, calibration, design, tour and rendering scripts under work, including modelsets.py, hall.py and precision/models.py under work/options. These earlier stages can overwrite later edits. Use a disposable copy to experiment with them. Some require separate tools such as Blender, additional Python libraries, private reference footage or earlier snapshots. They are not required to build the current app. Historical shell scripts include machine-specific publication steps. Use the root build.py workflow for this checkout.
