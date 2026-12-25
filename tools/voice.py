"""Record the spoken lines (public/say-*.mp3) with Kokoro, an open voice model.

    pip install kokoro-onnx soundfile numpy scipy
    python tools/voice.py path/to/kokoro-v1.0.onnx path/to/voices-v1.0.bin [line ...]

The two model files come from the kokoro-onnx releases page. Needs ffmpeg.
Add a new line below, then to `lines` in tools/assets.cjs.
"""
import subprocess, sys
from fractions import Fraction
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro
from scipy.signal import butter, lfilter, resample_poly, sosfilt

RATE = 48000
# name: words, voice, speed, semitones up. Bubble is the small deadpan one.
LINES = {
    "go": ("Let's go!", "am_puck", 0.89, 0),
    "ten": ("Ten seconds! Lock in!", "am_puck", 1.02, 0),
    "aura": ("Huge aura!", "am_puck", 0.89, 0),
    "came": ("You came!", "bm_fable", 1.0, 2.5),
    "town": ("In this town, every cat's out partying.", "bm_fable", 1.0, 2.5),
    "except": ("Except me.", "bm_fable", 1.0, 2.5),
    "huss": ("huss", "bm_fable", 1.0, 2),
    "cinema": ("Absolute cinema.", "am_puck", 0.9, 0),
    "cooked": ("Oh, we are so cooked.", "am_puck", 0.95, 0),
    "w": ("That is a certified W!", "am_puck", 0.95, 0),
    "cook": ("Let them cook!", "am_puck", 0.92, 0),
    "sixseven": ("Six... Seven!", "am_puck", 0.85, 0),
}
norm = lambda a: a / np.abs(a).max() * 0.89


def speak(voice, text, name, speed, up):
    """Speak slower, then play faster, so a higher voice keeps its timing."""
    f = 2 ** (up / 12)
    a, r = voice.create(text, voice=name, speed=speed / f, lang="en-gb" if name[0] == "b" else "en-us")
    q = Fraction(RATE / r / f).limit_denominator(400)
    a = norm(resample_poly(a, q.numerator, q.denominator))
    loud = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, loud[0] - 288) : loud[-1] + 2400]


def breath(a, order=34, size=1200):
    """Keep the shape of the mouth, swap the voice for air."""
    window, out, air = np.hanning(size), np.zeros(len(a) + size), np.random.default_rng(1)
    pre = lfilter([1, -0.9], [1], a)
    for i in range(0, len(a) - size, size // 2):
        x = pre[i : i + size] * window
        c = np.correlate(x, x, "full")[size - 1 : size + order]
        if c[0] < 1e-5:
            continue
        table = np.array([[c[abs(p - q)] for q in range(order)] for p in range(order)])
        k = np.linalg.solve(table + np.eye(order) * c[0] * 1e-3, c[1:])
        gain = np.sqrt(max(1e-9, (c[0] - k @ c[1:]) / size))
        out[i : i + size] += lfilter([gain], np.r_[1, -k], air.standard_normal(size)) * window
    return norm(out[: len(a)])


def bright(a):
    a = sosfilt(butter(2, 95, "high", fs=RATE, output="sos"), a)
    a = a + 0.28 * sosfilt(butter(1, 3800, "high", fs=RATE, output="sos"), a)
    return norm(np.tanh(norm(a) * 1.9))


if __name__ == "__main__":
    model, voices, *only = sys.argv[1:]
    voice = Kokoro(model, voices)
    public = Path(__file__).resolve().parent.parent / "public"
    for name in only or LINES:
        text, who, speed, up = LINES[name]
        a = speak(voice, text, who, speed, up)
        a = norm(breath(a) + 0.9 * a) if name == "huss" else bright(a)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-16:TP=-2", "-ar", "44100", "-b:a", "64k", "-map_metadata", "-1", str(public / f"say-{name}.mp3")],
            input=a.astype("<f4").tobytes(), check=True)
        print(name, round(len(a) / RATE, 2), "s")
