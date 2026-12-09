True Desire Loading V0.9.1
Upload index.html, style.css, script.js, config.js, logo.png to your GitHub Pages repository root.
YouTube mode: use the fullscreen icon in our music controls or the native YouTube fullscreen button. Native fullscreen depends on browser/FiveM support. Escape normally exits native fullscreen.
Optional youtubeCinemaOnStart: true in config.js expands the embed to the entire viewport and hides the custom UI. Escape restores the UI only if the host delivers the key event to the page; leave false for reliable access to controls. Ads and YouTube branding remain. The video itself may have letterboxing.
For true edge-to-edge video with True Desire UI over it, use source: local and add authorized direct video URLs or files to each track's file property. The video element uses object-fit: cover. No music files bundled.
