# Daily Word — Cinematic Presentation

This is a separate presentation project. It does not modify the live Daily Word app files.

## Output
- 1920 × 1080 Full HD MP4
- 180 seconds (3 minutes), 30 fps
- Cinematic scenes using images already published with Daily Word
- English male narration generated with Microsoft Edge TTS (Guy Neural)
- Sinhala supporting captions

## Render on GitHub
1. Open the repository's **Actions** tab.
2. Choose **Render Daily Word Cinematic Presentation**.
3. Select **Run workflow**.
4. Download the `daily-word-presentation` artifact from the completed run summary.

The workflow installs the renderer, generates the narration, and renders the MP4. The first render may take several minutes.

## Local rendering
From this folder, install Node dependencies, generate `public/narration.mp3` from `narration.txt` with Edge TTS, then run `npm run render`.

Edit `narration.txt` to revise the voice-over script.