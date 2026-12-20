# Portfolio experiments

Open `index.html` in a browser to compare the three designs. Each experiment has its own entry page, local fonts, résumé, and bundled Three.js scene. The public email and social links are the same across all three versions.

| Folder | Version | Main interaction |
| --- | --- | --- |
| `exp_1` | Signal Paths | Scroll through layers of a circuit study. |
| `exp_2` | Engineering Fieldbook | Rotate a gimbal and replay a pricing calculation. |
| `exp_3` | Project Postcards | Explore the four project nodes in a Three.js orbit. |

## Maintenance

Run from the `static_port` workspace root. These commands use the existing local esbuild and Three.js versions. The capture and check scripts use Python Playwright and Pillow.

```sh
npx --no-install esbuild New_try/exp_2/src/inspection.js --bundle --format=iife --global-name=InspectionModel --minify --legal-comments=none --outfile=New_try/exp_2/assets/inspection.js
npx --no-install esbuild New_try/exp_3/src/hero-scene.js --bundle --format=iife --global-name=Exp3HeroScene --minify --legal-comments=none --outfile=New_try/exp_3/assets/hero-scene.js
python -B New_try/capture_previews.py --poster-only
python -B New_try/exp_3/qa/capture_poster.py
python -B New_try/capture_previews.py
python -B New_try/check_experiments.py
```

See `exp_1/README.md` for its build instructions and the original research sources.
