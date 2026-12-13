# Speechify AI — Speech-to-Text Converter

A Class XII AI capstone website with live microphone recording and audio-file upload.

## Features
- Live microphone recording in a modern browser
- Upload WAV, MP3, M4A, and WebM audio
- English (India) and Hindi transcription
- Copy transcript and download it as a `.txt` file
- Responsive layout for laptops and phones

## Run locally (Windows)
1. Install Python 3.11.
2. Open Command Prompt in this project folder.
3. Run:
   ```
   py -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. Install FFmpeg and make sure `ffmpeg` is available in PATH.
5. Run:
   ```
   python app.py
   ```
6. Open `http://127.0.0.1:5000` in Chrome or Edge.

## Publish online with Render
1. Create a GitHub account at https://github.com/ and verify your email.
2. Create a new public repository named `speechify-ai`.
3. Upload the contents of this folder (not the ZIP itself) to the repository.
4. Create a Render account at https://render.com/ and connect GitHub.
5. In Render, choose **New** → **Blueprint** (or deploy the repository as a Docker web service).
6. Select the `speechify-ai` repository. Render reads `render.yaml` and builds the Dockerfile.
7. When deployment finishes, open the `onrender.com` URL shown in your Render dashboard.

## Notes and limitations
- The app uses the SpeechRecognition Python package and Google's online speech recognition service. It does not train a new AI model.
- Audio is sent to Google's recognition service for transcription. Do not submit sensitive recordings.
- A working internet connection is required.
- Browser microphone access requires HTTPS when deployed publicly (Render provides HTTPS).
- The free hosting tier may sleep when idle and the first request after inactivity may take longer.
- Google recognition may impose request or audio-duration limits. Very long files may fail; use shorter clips.
- This is a student demonstration project. Test it with your own sample recordings before presenting.
