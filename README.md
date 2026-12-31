# Sunflower Studio | Hand Gesture AR

A browser adaptation of the original Python/OpenCV/MediaPipe Sunflower AR Effect. The original desktop source remains in the nested project folder.

## Web app

- Manual growth and bloom controls work without a camera.
- Enable camera on HTTPS or localhost to load MediaPipe Tasks Vision and track up to two hands. Spread the left-hand thumb and index finger to grow the branches, and the right-hand thumb and index finger to bloom petals. Use the swap toggle if handedness appears reversed.
- Rendering and camera processing run locally in the browser. The model and WebAssembly assets are fetched from public CDNs when camera mode starts.
- Reset, full bloom, and save the canvas as PNG.

Serve `public/` using any static HTTP server, for example `python -m http.server 8080 -d public`. Open localhost:8080. Vercel uses the supplied static output-directory configuration. Camera permission and compatible browser are required for gesture mode. The manual experience remains available if camera access or model loading fails.

## Original desktop app

See `sunflower-hand-gesture-master/sunflower-hand-gesture-master/README.md` for the original Python workflow.
