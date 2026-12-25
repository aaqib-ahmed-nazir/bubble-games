"""Render the party tunes with NumPy and ffmpeg.

The lounge, sneaking, puzzle, marching, lo-fi, arcade, disco, beach and rock
tunes are original. The Christmas medley uses
three melodies that are long out of copyright: Jingle Bells (1857), Deck the
Halls and Good King Wenceslas (both traditional).
"""
from pathlib import Path
import re
import subprocess
import sys
import numpy as np

RATE = 44100
TAU = 2 * np.pi
OUT = Path(__file__).resolve().parents[1] / "public"
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
QUALITY = {
    "": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10],
    "6": [0, 4, 7, 9], "m6": [0, 3, 7, 9], "9": [0, 4, 7, 10, 14], "maj9": [0, 4, 7, 11, 14],
}


def pitch(name):
    m = re.fullmatch(r"([A-G])([#b]?)(\d)", name)
    return 12 * (int(m[3]) + 1) + STEPS[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]]


def chord(name):
    m = re.fullmatch(r"([A-G])([#b]?)(.*)", name)
    root = STEPS[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]]
    return root, QUALITY[m[3]]


def melody(text):
    """'E5:.5 r:1 G5:2' becomes (start, length, pitch) in beats."""
    at, out = 0.0, []
    for token in text.replace("|", " ").split():
        name, length = token.split(":")
        length = float(length)
        if name != "r":
            out.append((at, length, pitch(name)))
        at += length
    return out, at


class Tape:
    def __init__(self, bpm, bars, swing=0.0, seed=7):
        self.beat = 60 / bpm
        self.swing = swing
        self.size = round(bars * 4 * self.beat * RATE)
        self.out = np.zeros((self.size, 2))
        self.rng = np.random.default_rng(seed)

    def time(self, beat):
        # Push the second half of each beat back a little for a swung feel.
        whole, part = divmod(beat, 1)
        if self.swing and 0 < part < 1:
            part = part * (1 + self.swing) if part <= 0.5 else part + self.swing * (1 - part)
        return (whole + part) * self.beat

    def play(self, kind, start, length, note=60, level=0.2, pan=0.0):
        seconds = length * self.beat + {"bell": 0.9, "glock": 0.7, "pad": 0.35, "vibes": 0.6}.get(kind, 0.06)
        n = max(64, round(seconds * RATE))
        t = np.arange(n) / RATE
        p = TAU * 440 * 2 ** ((note - 69) / 12) * t
        noise = self.rng.normal(size=n + 1)
        sound = {
            "kick": lambda: np.sin(TAU * (48 * t + 2.2 * (1 - np.exp(-t * 42)))) * np.exp(-t * 14),
            "brush": lambda: np.diff(noise) * (np.exp(-t * 26) + 0.25 * np.exp(-t * 9)) * 0.6,
            "snare": lambda: np.diff(noise) * np.exp(-t * 24) * 0.55 + np.sin(TAU * 190 * t) * np.exp(-t * 38) * 0.7,
            "hat": lambda: np.diff(noise) * np.exp(-t * 60),
            "snap": lambda: (noise[1:] * 0.5 + np.sin(TAU * 1500 * t) * 0.5) * np.exp(-t * 60),
            "sleigh": lambda: np.diff(noise, prepend=0)[:n] * np.exp(-t * 16) * 0.5
            + sum(np.sin(TAU * f * t) for f in (4210, 5340, 6890)) * 0.1 * np.exp(-t * 20),
            "bass": lambda: (np.sin(p) + 0.4 * np.sin(2 * p) + 0.12 * np.sin(3 * p)) * np.exp(-t * 2.6),
            "pizz": lambda: (np.sin(p) + 0.5 * np.sin(2 * p) + 0.25 * np.sin(3 * p) + 0.12 * np.sin(4 * p)) * np.exp(-t * 11),
            "marimba": lambda: (np.sin(p) + 0.35 * np.sin(3.93 * p) * np.exp(-t * 22)) * np.exp(-t * 7),
            "vibes": lambda: (np.sin(p + 0.35 * np.sin(4 * p) * np.exp(-t * 9)) * (1 + 0.12 * np.sin(TAU * 5.2 * t))) * np.exp(-t * 2.7),
            "bell": lambda: (np.sin(p + 1.1 * np.sin(3.5 * p) * np.exp(-t * 6)) + 0.3 * np.sin(2 * p)) * np.exp(-t * 3.1),
            "glock": lambda: (np.sin(p) + 0.3 * np.sin(2.76 * p) * np.exp(-t * 12)) * np.exp(-t * 4.4),
            "reed": lambda: (np.sin(p + 0.03 * np.sin(TAU * 5 * t)) + 0.33 * np.sin(3 * p) + 0.14 * np.sin(5 * p)) * np.minimum(1, t * 22),
            "square": lambda: (np.sin(p) + np.sin(3 * p) / 3 + np.sin(5 * p) / 5 + np.sin(7 * p) / 7) * np.exp(-t * 3.2),
            "saw": lambda: sum(np.sin(i * p) / i for i in range(1, 9)) * np.exp(-t * 4),
            "crunch": lambda: np.tanh(3.2 * sum(np.sin(i * p) / i for i in range(1, 7))) * np.exp(-t * 2.4),
            "keys": lambda: np.sin(p + 0.9 * np.sin(p) * np.exp(-t * 4)) * (1 + 0.15 * np.sin(TAU * 4 * t)) * np.exp(-t * 1.9),
            "pluck": lambda: sum(np.sin(i * p) / i * np.exp(-t * (4 + 3 * i)) for i in range(1, 7)),
            "clap": lambda: np.diff(noise) * (np.exp(-t * 30) + 0.7 * np.exp(-np.abs(t - 0.018) * 120)) * 0.5,
            "open": lambda: np.diff(noise) * np.exp(-t * 13),
            "pad": lambda: (np.sin(p) + np.sin(p * 1.004) + 0.25 * np.sin(2 * p)) * np.minimum(1, t * 5),
        }[kind]()
        sound = sound * np.minimum(1, t * 500) * np.minimum(1, (seconds - t) * 24) * level
        at = round(self.time(start) * RATE) % self.size
        data = sound[:, None] * np.array([1 - pan, 1 + pan])
        while len(data):
            room = self.size - at
            part = data[:room]
            self.out[at : at + len(part)] += part
            data, at = data[room:], 0

    def save(self, name, echo=1.0):
        out = self.out
        # Wrapping the echoes keeps the loop seamless.
        for delay, mix in [(0.13, 0.13), (0.27, 0.085), (0.43, 0.05), (0.61, 0.03)]:
            out = out + mix * echo * np.roll(self.out[:, ::-1], round(delay * RATE), axis=0)
        out = np.tanh(out * 0.92 / np.percentile(np.abs(out), 99.7)) * 0.9
        pcm = (out * 32000).astype("<i2")
        target = OUT / f"tune-{name}.mp3"
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "-", "-b:a", "128k", str(target)],
            input=pcm.tobytes(), check=True,
        )
        print(target.name, round(self.size / RATE, 1), "seconds")


def voicing(name, low=55):
    root, shape = chord(name)
    return sorted((root + s - low) % 12 + low for s in shape)


def hub():
    a = """r:.5 E5:.5 G5:1 E5:.5 D5:.5 C5:1 | A4:1.5 C5:.5 E5:2 | r:.5 D5:.5 F5:1 A5:.5 F5:.5 D5:1 | B4:1.5 D5:.5 G4:2 |
    r:.5 G5:.5 B5:1 G5:.5 E5:.5 D5:1 | C#5:1.5 E5:.5 A4:2 | D5:.5 E5:.5 F5:.5 A5:.5 G5:1 F5:1 | E5:.5 D5:.5 B4:1 G4:2"""
    b = """C6:1 A5:.5 F5:.5 C5:2 | Ab5:1 F5:.5 D5:.5 C5:2 | B4:.5 D5:.5 G5:1 E5:2 | C#5:.5 E5:.5 A5:1 G5:2 |
    F5:.5 E5:.5 D5:.5 F5:.5 A5:1 C6:1 | B5:.5 A5:.5 G5:.5 F5:.5 D5:2 | E5:1 G5:.5 E5:.5 C5:2 | r:2 G4:.5 A4:.5 B4:.5 D5:.5"""
    ca = "Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7".split()
    cb = "Fmaj7 Fm6 Em7 A7 Dm7 G7 C6 G7".split()
    tape = Tape(112, 32, swing=0.3)
    for part, (line, chords) in enumerate([(a, ca), (a, ca), (b, cb), (a, ca)]):
        base = part * 32
        for s, n, k in melody(line)[0]:
            tape.play("vibes" if part != 1 else "marimba", base + s, n, k, 0.3, -0.15)
            if part in (1, 3):
                tape.play("glock", base + s, n, k + 12, 0.07, 0.35)
        for bar, name in enumerate(chords):
            at = base + bar * 4
            root, shape = chord(name)
            low = 36 + root if root > 4 else 48 + root
            for i, (s, off) in enumerate([(0, 0), (1, shape[1]), (2, shape[2]), (3, shape[-1])]):
                tape.play("bass", at + s, 0.9, low + off - (12 if low + off > 55 else 0), 0.34)
            for s in (0.5, 2, 3.5) if bar % 2 else (0, 1.5, 2.5):
                for i, k in enumerate(voicing(name)):
                    tape.play("vibes", at + s, 0.4, k, 0.052, -0.4 + i * 0.25)
            for s in range(4):
                tape.play("brush", at + s, 0.5, level=0.075 if s % 2 else 0.035, pan=0.2)
                tape.play("hat", at + s + 0.5, 0.2, level=0.03, pan=-0.3)
                if s % 2:
                    tape.play("snap", at + s, 0.1, level=0.1, pan=0.1)
            tape.play("kick", at, 0.5, level=0.3)
            tape.play("kick", at + 2.5, 0.5, level=0.18)
    tape.save("hub")


def xmas():
    jingle = """E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 |
    E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 | E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 |
    F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:3 r:1"""
    cj = "C|C|C|C|F|C|D7|G|C|C|C|C|F|C|G7|C"
    deck = """G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 |
    G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 |
    D5:1.5 E5:.5 F5:1 D5:1 | E5:1.5 F5:.5 G5:1 D5:1 | E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 | B5:1 A5:1 G5:2 |
    G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5:1 D5:1 C5:2"""
    cd = "C|C|G C|G C|C|C|G C|G C|G|C G|C G|D7 G|C|C|F C|G C"
    king = """C5:1 C5:1 C5:1 D5:1 | C5:1 C5:1 G4:2 | A4:1 G4:1 A4:1 B4:1 | C5:2 C5:2 | C5:1 C5:1 C5:1 D5:1 | C5:1 C5:1 G4:2 |
    A4:1 G4:1 A4:1 B4:1 | C5:2 C5:2 | G5:1 F5:1 E5:1 D5:1 | E5:1 D5:1 C5:2 | A4:1 G4:1 A4:1 B4:1 | C5:2 C5:2 |
    G4:1 G4:1 A4:1 B4:1 | C5:1 C5:1 D5:2 | G5:1 F5:1 E5:1 D5:1 | C5:2 F5:2 | C5:4 | r:4"""
    ck = "C|C|F G|C|C|C|F G|C|C|G C|F G|C|G|C G|C G|C F|C|G7"
    tape = Tape(132, 50, swing=0.12, seed=25)
    base = 0
    for n_song, (line, chords) in enumerate([(jingle, cj), (deck, cd), (king, ck)]):
        notes, length = melody(line)
        for s, n, k in notes:
            tape.play("bell", base + s, n, k, 0.24, -0.1)
            tape.play("glock", base + s, n, k + 12, 0.075, 0.3)
            if n_song == 2:
                tape.play("reed", base + s, n * 0.9, k - 12, 0.05, -0.3)
        for bar, names in enumerate(chords.split("|")):
            names = names.split()
            at = base + bar * 4
            for half in range(2):
                name = names[min(half, len(names) - 1)]
                root, shape = chord(name)
                low = 36 + root if root > 4 else 48 + root
                tape.play("bass", at + half * 2, 0.9, low, 0.34)
                tape.play("bass", at + half * 2 + 1, 0.8, low + 7 - (12 if low > 47 else 0), 0.24)
                for i, k in enumerate(voicing(name)):
                    tape.play("pizz", at + half * 2 + 1, 0.4, k, 0.1, -0.3 + i * 0.3)
                    tape.play("pizz", at + half * 2 + (1.5 if half else 0.5), 0.3, k + 12, 0.045, 0.3 - i * 0.3)
            for s in range(8):
                tape.play("sleigh", at + s / 2, 0.3, level=0.1 if s % 2 == 0 else 0.055, pan=0.3)
            for s in (0, 2):
                tape.play("kick", at + s, 0.4, level=0.3)
            for s in (1, 3):
                tape.play("brush", at + s, 0.4, level=0.1)
        base += length
    tape.save("xmas")


def sneak():
    a = """A4:.5 r:.5 C5:.5 r:.5 E5:.5 r:.5 D#5:.5 E5:.5 | r:1 C5:.5 r:.5 A4:1 r:1 | G#4:.5 r:.5 B4:.5 r:.5 D5:.5 r:.5 C#5:.5 D5:.5 | r:1 B4:.5 r:.5 G#4:1 r:1 |
    A4:.5 B4:.5 C5:.5 D5:.5 D#5:.5 E5:.5 r:1 | F5:.5 r:.5 E5:.5 r:.5 D5:.5 r:.5 C5:.5 r:.5 | B4:.5 C5:.5 B4:.5 A4:.5 G#4:.5 r:.5 E4:.5 r:.5 | A4:1 r:3"""
    b = """r:.5 F5:.5 A5:1 G#5:.5 A5:.5 F5:1 | r:.5 E5:.5 A5:1 G#5:.5 A5:.5 E5:1 | r:.5 D5:.5 G#5:1 F5:.5 E5:.5 D5:1 | C5:.5 B4:.5 C5:.5 D5:.5 E5:2 |
    F5:1 E5:.5 F5:.5 A5:1 F5:1 | E5:1 D#5:.5 E5:.5 G5:1 E5:1 | D#5:.5 F#5:.5 A5:.5 F#5:.5 D#5:1 B4:1 | E5:.5 r:.5 E5:.5 r:.5 G#4:.5 r:1.5"""
    ca = "Am Am E7 E7 Am Dm E7 Am".split()
    cb = "Dm Am E7 Am F C B7 E7".split()
    tape = Tape(104, 32, swing=0.26, seed=12)
    for part, (line, chords) in enumerate([(a, ca), (a, ca), (b, cb), (a, ca)]):
        base = part * 32
        for s, n, k in melody(line)[0]:
            if part == 2:
                tape.play("reed", base + s, n * 0.85, k - 12, 0.13, -0.15)
            else:
                tape.play("pizz", base + s, 0.5, k, 0.36, -0.15)
                if part == 1:
                    tape.play("reed", base + s, n * 0.6, k - 12, 0.07, 0.25)
                if part == 3:
                    tape.play("glock", base + s, 0.4, k + 12, 0.08, 0.3)
        for bar, name in enumerate(chords):
            at = base + bar * 4
            root, shape = chord(name)
            low = 36 + root if root > 3 else 48 + root
            for s, off in [(0, 0), (1, shape[2]), (2, 0), (3, shape[2])]:
                tape.play("pizz", at + s, 0.6, low + off - (12 if off and low > 45 else 0), 0.42)
            for s in (1, 3):
                for i, k in enumerate(voicing(name)):
                    tape.play("pizz", at + s, 0.3, k, 0.07, -0.3 + i * 0.25)
                tape.play("snap", at + s, 0.1, level=0.1, pan=0.25)
            for s in range(4):
                tape.play("hat", at + s + 0.5, 0.1, level=0.032, pan=-0.3)
            if bar % 4 == 3:
                for i in range(3):
                    tape.play("marimba", at + 2.5 + i * 0.5, 0.3, 84 - i * 3, 0.08, 0.4)
    tape.save("sneak", 1.2)


def puzzle():
    ca = "Dmaj9 Bm7 Gmaj7 A6 Dmaj9 F#m7 Gmaj7 A".split()
    cb = "Em7 A7 F#m7 Bm7 Gmaj7 A6 Dmaj9 A7".split()
    a = """r:1 F#5:1 A5:.5 F#5:.5 E5:1 | D5:2 r:1 A4:.5 B4:.5 | D5:1 B4:.5 D5:.5 F#5:2 | E5:3 r:1 |
    r:1 F#5:1 A5:.5 B5:.5 A5:1 | F#5:2 r:1 E5:.5 F#5:.5 | G5:1 F#5:.5 E5:.5 D5:1 B4:1 | A4:3 r:1"""
    b = """B4:.5 E5:.5 G5:1 F#5:.5 E5:.5 D5:1 | C#5:1.5 E5:.5 A5:2 | A5:.5 F#5:.5 C#5:1 E5:.5 F#5:.5 A5:1 | B5:3 r:1 |
    B5:.5 A5:.5 G5:1 F#5:.5 G5:.5 B5:1 | A5:1.5 E5:.5 C#5:2 | D5:1 F#5:.5 A5:.5 E5:1 F#5:1 | E5:3 r:1"""
    tape = Tape(118, 32, seed=4)
    for part, (line, chords) in enumerate([(a, ca), (a, ca), (b, cb), (a, ca)]):
        base = part * 32
        if part:
            for s, n, k in melody(line)[0]:
                tape.play("glock" if part != 2 else "vibes", base + s, n, k, 0.22, 0.15)
        for bar, name in enumerate(chords):
            at = base + bar * 4
            root, shape = chord(name)
            tones = voicing(name, 57)
            run = tones + [k + 12 for k in tones]
            order = [0, 2, 4, 3, 5, 4, 2, 3] if bar % 2 else [0, 3, 2, 4, 3, 5, 4, 2]
            for i, j in enumerate(order):
                tape.play("marimba", at + i / 2, 0.45, run[j % len(run)], 0.2 if i % 4 == 0 else 0.14, -0.35 + (i % 4) * 0.2)
            for i, k in enumerate(tones):
                tape.play("pad", at, 3.9, k - 12, 0.026, -0.4 + i * 0.25)
            low = 36 + root if root > 1 else 48 + root
            for s, n in [(0, 1.4), (1.5, 0.45), (2.5, 1.2)]:
                tape.play("bass", at + s, n, low, 0.32)
            for s in (0, 2):
                tape.play("kick", at + s, 0.4, level=0.26)
            for s in (1, 3):
                tape.play("snap", at + s, 0.1, level=0.13, pan=0.1)
            for s in range(8):
                tape.play("hat", at + s / 2, 0.1, level=0.022 if s % 2 == 0 else 0.042, pan=0.3)
    tape.save("puzzle")


def ops():
    # A very serious march for some very small soldiers.
    a = """D4:.75 D4:.25 F4:.5 A4:.5 D5:1.5 r:.5 | C5:.75 A4:.25 Bb4:.5 G4:.5 A4:2 | Bb4:.75 Bb4:.25 A4:.5 G4:.5 F4:1 D4:1 | E4:.75 F4:.25 E4:.5 C#4:.5 A3:1 r:1 |
    D4:.75 D4:.25 F4:.5 A4:.5 D5:1.5 E5:.5 | F5:.75 E5:.25 D5:.5 C5:.5 Bb4:1 G4:1 | A4:.5 D5:.5 F5:.5 E5:.5 C#5:.5 E5:.5 A4:1 | D5:1 D5:.5 D5:.5 D5:1 r:1"""
    b = """F5:1.5 C5:.5 A4:1 F5:1 | G5:.75 F5:.25 E5:.5 D5:.5 C5:2 | Bb4:.75 D5:.25 F5:1 E5:.5 D5:.5 F5:1 | E5:.75 D5:.25 C5:.5 Bb4:.5 A4:2 |
    G4:.5 Bb4:.5 D5:1 G5:1.5 F5:.5 | F5:.5 A4:.5 D5:1 F5:1.5 E5:.5 | E5:.5 E5:.5 C#5:.5 E5:.5 G5:.5 F5:.5 E5:.5 C#5:.5 | A4:1 A4:.5 A4:.5 A4:1 r:1"""
    ca = "Dm Dm Gm A7 Dm Gm A7 Dm".split()
    cb = "F C Bb F Gm Dm A7 A7".split()
    tape = Tape(126, 32, seed=31)
    for part, (line, chords) in enumerate([(a, ca), (a, ca), (b, cb), (a, ca)]):
        base = part * 32
        for s, n, k in melody(line)[0]:
            tape.play("pizz" if part == 0 else "reed", base + s, n * 0.8, k if part == 0 else k, 0.34 if part == 0 else 0.13, -0.12)
            if part:
                tape.play("vibes", base + s, n * 0.7, k + 12, 0.09, 0.3)
            if part == 3:
                tape.play("glock", base + s, n, k + 12, 0.08, 0.35)
        for bar, name in enumerate(chords):
            at = base + bar * 4
            root, shape = chord(name)
            low = 36 + root if root > 3 else 48 + root
            for s, off in [(0, 0), (1, shape[2]), (2, 0), (3, shape[2]), (3.5, shape[1])]:
                tape.play("bass", at + s, 0.5, low + off - (12 if low + off > 52 else 0), 0.36)
            for s in (0.5, 1.5, 2.5, 3.5):
                for i, k in enumerate(voicing(name)):
                    tape.play("pizz", at + s, 0.25, k, 0.07, -0.35 + i * 0.28)
            for s in (0, 2):
                tape.play("kick", at + s, 0.4, level=0.34)
            for s, v in [(0.75, 0.05), (1, 0.15), (1.75, 0.05), (2.5, 0.06), (2.75, 0.06), (3, 0.15), (3.5, 0.07), (3.75, 0.07)]:
                tape.play("snare", at + s, 0.2, level=v, pan=0.15)
            if bar % 4 == 3:
                for i in range(8):
                    tape.play("snare", at + 3 + i / 8, 0.12, level=0.05 + i * 0.012, pan=0.15)
    tape.save("ops", 0.8)


def loop(name, bpm, seed, tunes, play, swing=0.0, echo=1.0):
    """Four parts of eight bars: A, A, B, A. `play` adds the band for each bar."""
    tape = Tape(bpm, 32, swing=swing, seed=seed)
    for part, (line, chords, lead) in enumerate(tunes):
        base = part * 32
        notes, length = melody(line)
        assert length == 32, (name, part, length)
        for s, n, k in notes:
            for kind, up, level, pan in lead:
                tape.play(kind, base + s, n, k + up, level, pan)
        for bar, sound in enumerate(chords.split()):
            root, shape = chord(sound)
            low = 36 + root if root > 3 else 48 + root
            play(tape, base + bar * 4, bar, part, low, shape, voicing(sound))
    tape.save(name, echo)


def lofi():
    a = """r:1 G5:.5 E5:.5 D5:1 B4:1 | C5:2 r:1 E5:.5 G5:.5 | A5:1.5 G5:.5 E5:1 C5:1 | D5:3 r:1 |
    r:1 G5:.5 A5:.5 B5:1 G5:1 | E5:2 r:1 D5:.5 E5:.5 | F5:1 E5:.5 C5:.5 A4:1 C5:1 | D5:2 B4:2"""
    b = """C6:1.5 B5:.5 A5:1 E5:1 | G5:2 r:1 E5:1 | F5:1.5 E5:.5 D5:1 A4:1 | B4:2 r:2 |
    C5:.5 D5:.5 E5:1 G5:1 A5:1 | G5:1 E5:1 C5:2 | A4:1 C5:.5 D5:.5 F5:1 E5:1 | D5:3 r:1"""
    ca, cb = "Em7 Cmaj9 Am7 G6 Em7 Am7 Dm7 G7", "Am7 Em7 Dm7 G7 Cmaj7 Am7 Dm7 G7"

    def play(tape, at, bar, part, low, shape, tones):
        for s in (0, 2.5) if bar % 2 else (0, 1.5):
            for i, k in enumerate(tones):
                tape.play("keys", at + s, 1.8, k, 0.075, -0.35 + i * 0.22)
        for s, off, n in [(0, 0, 1.4), (1.5, 0, 0.5), (2.5, shape[2] - 12, 1.2)]:
            tape.play("bass", at + s, n, low + off, 0.36)
        for s in (0, 1.75, 2.5):
            tape.play("kick", at + s, 0.5, level=0.34 if s == 0 else 0.24)
        for s in (1, 3):
            tape.play("snare", at + s, 0.3, level=0.12, pan=0.05)
        for s in range(8):
            tape.play("hat", at + s / 2, 0.1, level=0.02 if s % 2 else 0.035, pan=0.25)
        # A little dust on the record.
        for s in tape.rng.random(5) * 4:
            tape.play("snap", at + s, 0.05, level=0.012, pan=tape.rng.random() - 0.5)

    lead = [("vibes", 0, 0.2, 0.12)]
    loop("lofi", 82, 41, [(a, ca, []), (a, ca, lead), (b, cb, [("keys", 0, 0.26, -0.1)]), (a, ca, lead)], play, swing=0.34, echo=1.5)


def arcade():
    a = """C5:.5 E5:.5 G5:.5 C6:.5 B5:.5 G5:.5 E5:1 | A5:.5 F5:.5 C5:.5 F5:.5 A5:1 G5:1 | E5:.5 G5:.5 B5:.5 G5:.5 A5:1 E5:1 | D5:.5 E5:.5 F5:.5 A5:.5 G5:2 |
    C5:.5 E5:.5 G5:.5 C6:.5 D6:.5 C6:.5 G5:1 | A5:.5 C6:.5 A5:.5 F5:.5 E5:1 C5:1 | D5:.5 F5:.5 A5:.5 F5:.5 G5:.5 F5:.5 D5:.5 B4:.5 | C5:1 G5:.5 G5:.5 C6:1 r:1"""
    b = """A5:1 E5:.5 A5:.5 C6:1 B5:.5 A5:.5 | G5:1 D5:.5 G5:.5 B5:2 | F5:1 C5:.5 F5:.5 A5:1 G5:.5 F5:.5 | E5:1 G#5:1 B5:2 |
    C6:.5 B5:.5 A5:.5 E5:.5 A5:1 C6:1 | B5:.5 A5:.5 G5:.5 D5:.5 G5:1 B5:1 | A5:.5 G5:.5 F5:.5 A5:.5 C6:1 D6:1 | B5:.5 G5:.5 B5:.5 D6:.5 G5:2"""
    ca, cb = "C F Em G C F G C", "Am G F E Am G F G"

    def play(tape, at, bar, part, low, shape, tones):
        for s in range(8):
            tape.play("square", at + s / 2, 0.4, low + (12 if s % 2 else 0), 0.13, 0)
        run = [k + 12 for k in tones] + [tones[0] + 24]
        for s in range(16):
            tape.play("square", at + s / 4, 0.18, run[s % len(run)], 0.034, 0.45 if s % 2 else -0.45)
        for s in range(4):
            tape.play("kick", at + s, 0.3, level=0.32)
            tape.play("hat", at + s + 0.5, 0.1, level=0.07, pan=0.2)
        for s in (1, 3):
            tape.play("snare", at + s, 0.2, level=0.15)
        if bar == 7:
            for i in range(8):
                tape.play("snare", at + 3 + i / 8, 0.1, level=0.05 + i * 0.012)

    lead = [("square", 0, 0.13, -0.1), ("square", 12, 0.03, 0.4)]
    loop("arcade", 150, 42, [(a, ca, lead[:1]), (a, ca, lead), (b, cb, lead), (a, ca, lead)], play, echo=0.7)


def disco():
    a = """r:.5 A4:.5 C5:.5 D5:.5 E5:1 G5:.5 E5:.5 | r:.5 D5:.5 E5:.5 D5:.5 C5:1 A4:1 | r:.5 F5:.5 F5:.5 E5:.5 C5:1 A4:.5 C5:.5 | D5:1 B4:.5 D5:.5 G5:2 |
    r:.5 A4:.5 C5:.5 D5:.5 E5:1 A5:.5 G5:.5 | r:.5 E5:.5 G5:.5 E5:.5 D5:1 C5:1 | F5:.5 A5:.5 C6:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 | E5:1 E5:.5 E5:.5 A5:1 r:1"""
    b = """C6:1.5 A5:.5 F5:1 A5:1 | B5:1.5 G5:.5 D5:1 G5:1 | G5:1 E5:.5 G5:.5 B5:1 G5:1 | A5:2 r:.5 E5:.5 G5:.5 A5:.5 |
    C6:1.5 A5:.5 F5:1 C6:1 | D6:1.5 B5:.5 G5:1 B5:1 | C6:.5 B5:.5 A5:.5 G5:.5 E5:1 D5:1 | E5:1 G#5:1 B5:1 r:1"""
    ca, cb = "Am7 Am7 Fmaj7 G Am7 C Fmaj7 E7", "Fmaj7 G Em7 Am7 Fmaj7 G Am7 E7"

    def play(tape, at, bar, part, low, shape, tones):
        for s in range(8):
            tape.play("bass", at + s / 2, 0.42, low + (12 if s % 2 else 0) + (shape[2] - 12 if s == 6 else 0), 0.33)
        for s in (0.5, 0.75, 1.5, 2.25, 2.5, 3.5):
            for i, k in enumerate(tones):
                tape.play("pluck", at + s, 0.16, k + 12, 0.07, -0.45 + i * 0.12)
        for i, k in enumerate(tones):
            tape.play("pad", at, 3.8, k + 12, 0.018, -0.4 + i * 0.27)
        for s in range(4):
            tape.play("kick", at + s, 0.4, level=0.42)
            tape.play("open", at + s + 0.5, 0.25, level=0.085, pan=0.2)
            tape.play("hat", at + s, 0.1, level=0.04, pan=-0.2)
        for s in (1, 3):
            tape.play("clap", at + s, 0.3, level=0.24)

    lead = [("saw", 0, 0.13, -0.1), ("bell", 12, 0.05, 0.3)]
    loop("disco", 120, 43, [(a, ca, []), (a, ca, lead), (b, cb, [("saw", 0, 0.1, -0.1), ("reed", 0, 0.05, 0.25)]), (a, ca, lead)], play)


def beach():
    a = """E5:1 G5:.5 E5:.5 C5:1 r:1 | D5:.5 E5:.5 D5:.5 B4:.5 G4:1 r:1 | A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 | F5:1 E5:.5 D5:.5 C5:2 |
    E5:1 G5:.5 A5:.5 G5:1 E5:1 | D5:.5 G5:.5 D5:.5 B4:.5 D5:2 | F5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:1 | C5:2 r:2"""
    b = """A5:1 A5:.5 G5:.5 F5:1 C5:1 | G5:1 G5:.5 F5:.5 E5:1 C5:1 | F5:.5 E5:.5 D5:1 G5:1 B4:1 | C5:.5 D5:.5 E5:1 G5:2 |
    A5:1 C6:.5 A5:.5 F5:1 A5:1 | G5:1 E5:.5 G5:.5 C6:2 | D5:.5 E5:.5 F#5:1 A5:1 F#5:1 | G5:1 F5:.5 D5:.5 B4:2"""
    ca, cb = "C G Am F C G F C", "F C G C F C D7 G7"

    def play(tape, at, bar, part, low, shape, tones):
        for s, off, n in [(0, 0, 0.8), (1.5, shape[1], 0.4), (2, shape[2], 0.8), (3.5, shape[1], 0.4)]:
            tape.play("bass", at + s, n, low + off - (12 if low + off > 52 else 0), 0.38)
        for s in (0.5, 1.5, 2.5, 3.5):
            for i, k in enumerate(tones):
                tape.play("pluck", at + s + i * 0.02, 0.2, k + 12, 0.12, -0.35 + i * 0.2)
        for s in (0, 2):
            tape.play("kick", at + s, 0.4, level=0.26)
        for s in (1, 3):
            tape.play("snap", at + s, 0.1, level=0.16, pan=0.2)
        for s in range(8):
            tape.play("brush", at + s / 2, 0.15, level=0.055 if s % 2 else 0.025, pan=-0.3)

    lead = [("marimba", 0, 0.34, 0.1)]
    loop("beach", 104, 44, [(a, ca, []), (a, ca, lead), (b, cb, lead + [("glock", 12, 0.05, -0.3)]), (a, ca, lead + [("marimba", -12, 0.12, -0.3)])], play, swing=0.18)


def rock():
    a = """E5:.5 E5:.5 G5:.5 A5:1 G5:.5 E5:1 | D5:.5 E5:.5 G5:1 E5:2 | A5:.5 A5:.5 G5:.5 E5:1 D5:.5 E5:1 | B4:.5 D5:.5 E5:3 |
    E5:.5 E5:.5 G5:.5 A5:1 B5:.5 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | C5:.5 E5:.5 G5:1 D5:.5 F#5:.5 A5:1 | E5:1 E5:.5 E5:.5 E5:1 r:1"""
    b = """G5:1.5 B5:.5 D6:1 B5:1 | A5:1.5 F#5:.5 D5:2 | B5:1.5 A5:.5 G5:1 E5:1 | C5:.5 E5:.5 G5:1 E5:2 |
    G5:1.5 B5:.5 D6:1 E6:1 | D6:.5 B5:.5 A5:1 F#5:2 | C6:1 B5:.5 A5:.5 G5:1 A5:1 | B5:1 B5:.5 B5:.5 B5:1 r:1"""
    ca, cb = "Em Em A Em Em G C Em", "G D Em C G D C B"

    def play(tape, at, bar, part, low, shape, tones):
        for s in range(8):
            tape.play("bass", at + s / 2, 0.45, low, 0.3)
            loud = 0.075 if s in (0, 3, 6) else 0.04
            for off, pan in [(0, -0.5), (7, 0.5), (12, 0.1)]:
                tape.play("crunch", at + s / 2, 0.42, low + 12 + off, loud, pan)
            tape.play("hat", at + s / 2, 0.1, level=0.075, pan=0.25)
        for s in (0, 1.5, 2, 2.5) if bar % 2 else (0, 2, 2.5):
            tape.play("kick", at + s, 0.4, level=0.42)
        for s in (1, 3):
            tape.play("snare", at + s, 0.3, level=0.27)
        if bar in (3, 7):
            for i in range(4):
                tape.play("snare", at + 3 + i / 4, 0.2, level=0.12 + i * 0.03)
        if bar == 0:
            tape.play("open", at, 1.5, level=0.2, pan=-0.2)

    lead = [("crunch", 0, 0.11, 0.05)]
    loop("rock", 138, 45, [(a, ca, []), (a, ca, lead), (b, cb, lead + [("saw", 12, 0.04, 0.3)]), (a, ca, lead)], play, echo=0.8)


if __name__ == "__main__":
    every = {f.__name__: f for f in (hub, xmas, sneak, puzzle, ops, lofi, arcade, disco, beach, rock)}
    for tune in sys.argv[1:] or every:
        every[tune]()
