import os
import tempfile
from flask import Flask, render_template, request, jsonify
import speech_recognition as sr
from pydub import AudioSegment

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024  # 25 MB

LANGUAGES = {"en-IN", "hi-IN"}

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/transcribe", methods=["POST"])
def transcribe():
    uploaded = request.files.get("audio")
    language = request.form.get("language", "en-IN")
    if language not in LANGUAGES:
        return jsonify(error="Please choose English or Hindi."), 400
    if not uploaded or not uploaded.filename:
        return jsonify(error="Please record or select an audio file."), 400

    suffix = os.path.splitext(uploaded.filename)[1] or ".webm"
    temp_input = None
    temp_wav = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as f:
            uploaded.save(f)
            temp_input = f.name
        temp_wav = temp_input + ".wav"
        # ffmpeg (installed in the Docker image) handles common browser/audio formats.
        audio = AudioSegment.from_file(temp_input)
        audio = audio.set_channels(1).set_frame_rate(16000)
        audio.export(temp_wav, format="wav")

        recognizer = sr.Recognizer()
        with sr.AudioFile(temp_wav) as source:
            data = recognizer.record(source)
        result = recognizer.recognize_google(data, language=language)
        return jsonify(text=result)
    except sr.UnknownValueError:
        return jsonify(error="Sorry, the speech could not be understood. Please try a clearer recording."), 422
    except sr.RequestError:
        return jsonify(error="The speech recognition service could not be reached. Check your internet connection and try again."), 502
    except Exception as exc:
        return jsonify(error="Could not process this audio file. Try a WAV, MP3, M4A, or WebM file. Details: " + str(exc)), 400
    finally:
        for path in (temp_input, temp_wav):
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass

@app.errorhandler(413)
def too_large(_):
    return jsonify(error="That file is too large. Please choose an audio file under 25 MB."), 413

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
