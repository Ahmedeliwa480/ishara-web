# Ishara web build

This repository holds the compiled web build of Ishara, an Egyptian Sign Language
app, and nothing else. The source (Flutter app, engine, model pipeline, design
sources) stays in a private repository.

- App: https://ahmedeliwa480.github.io/ishara-web/
- Build: `flutter build web --release` from the private source repo

The recognition model runs in the browser. No video leaves the device and no
server is involved in inference.

Honest state of the model: the shipped classifier reaches 49.3% top-1 accuracy
on held-out signers from the KArSL dataset, and the app shows a low-confidence
state instead of a confident answer when the score is weak. Arabic Sign Language
recognition at this level is a starting point, not a finished product.

Pages for stages that are not built yet say so on the screen.
