const scores = new Map();
// A little two-vowel call. The filters move with the pitch to make the second
// half rounder. Don't stack a whole chorus when several karts use it at once.
let lastMeow = -1;
function meow(happy) {
  if (!audio || muted || audio.currentTime - lastMeow < 0.4) return;
  const t = (lastMeow = audio.currentTime);
  const voice = audio.createOscillator(),
    out = audio.createGain();
  voice.type = "sawtooth";
  const base = happy ? 540 : 370;
  voice.frequency.setValueAtTime(base * 0.72, t);
  voice.frequency.exponentialRampToValueAtTime(base * 1.26, t + 0.09);
  voice.frequency.exponentialRampToValueAtTime(base * 1.18, t + 0.16);
  voice.frequency.exponentialRampToValueAtTime(
    base * (happy ? 1.06 : 0.62),
    t + 0.38,
  );
  for (const [start, end] of [
    [810, 550],
    [2140, 1090],
  ]) {
    const vowel = audio.createBiquadFilter();
    vowel.type = "bandpass";
    vowel.Q.value = 3.7;
    vowel.frequency.setValueAtTime(start, t + 0.06);
    vowel.frequency.exponentialRampToValueAtTime(end, t + 0.29);
    voice.connect(vowel).connect(out);
  }
  out.gain.setValueAtTime(0.001, t);
  out.gain.exponentialRampToValueAtTime(0.137, t + 0.045);
  out.gain.exponentialRampToValueAtTime(0.09, t + 0.24);
  out.gain.exponentialRampToValueAtTime(0.001, t + 0.41);
  out.connect(audio.destination);
  voice.start(t);
  voice.stop(t + 0.42);
}
// A cartoon wolf: up, hold, and a long slide down. Two friends join in.
function howl() {
  if (!audio || muted) return;
  [[0, 1], [0.22, 1.26], [0.4, 0.8]].forEach(([wait, high], i) => {
    const t = audio.currentTime + wait,
      voice = audio.createOscillator(),
      out = audio.createGain();
    voice.type = "triangle";
    voice.frequency.setValueAtTime(260 * high, t);
    voice.frequency.exponentialRampToValueAtTime(560 * high, t + 0.28);
    voice.frequency.setValueAtTime(560 * high, t + 0.75);
    voice.frequency.exponentialRampToValueAtTime(330 * high, t + 1.35);
    out.gain.setValueAtTime(0.001, t);
    out.gain.exponentialRampToValueAtTime(i ? 0.06 : 0.13, t + 0.2);
    out.gain.setValueAtTime(i ? 0.06 : 0.13, t + 0.8);
    out.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    voice.connect(out).connect(audio.destination);
    voice.start(t);
    voice.stop(t + 1.42);
  });
}
let song,
  motor,
  skid,
  musicGain,
  waterFilter,
  songId = 0,
  playingFinal = false;
function playMusic() {
  if (!audio) return;
  if (song) {
    song.stop();
    song = null;
  }
  const generation = ++songId,
    track = course;
  playingFinal = false;
  if (!motor) {
    const voice = (type) => {
      const osc = audio.createOscillator(),
        g = audio.createGain();
      osc.type = type;
      g.gain.value = 0;
      osc.connect(g).connect(audio.destination);
      osc.start();
      return { osc, g };
    };
    motor = voice("triangle");
    skid = voice("sawtooth");
  }
  const file = Party.song("course" + track);
  if (!file) return;
  if (!scores.has(file)) {
    // Three decoded scores cover a full cup without retaining all nine.
    if (scores.size >= 3) scores.delete(scores.keys().next().value);
    scores.set(
      file,
      fetch("/" + file + ".mp3")
        .then((r) => {
          if (!r.ok) throw Error("Music unavailable");
          return r.arrayBuffer();
        })
        .then((data) => audio.decodeAudioData(data)),
    );
  }
  scores
    .get(file)
    .then((buffer) => {
      if (generation !== songId || !["race", "paused"].includes(phase)) return;
      song = audio.createBufferSource();
      song.buffer = buffer;
      song.loop = true;
      musicGain = audio.createGain();
      musicGain.gain.value = muted || phase === "paused" ? 0 : 0.32;
      waterFilter = audio.createBiquadFilter();
      waterFilter.type = "lowpass";
      waterFilter.frequency.value = 18000;
      song.connect(waterFilter).connect(musicGain).connect(audio.destination);
      song.start(audio.currentTime + Math.max(0, -elapsed));
    })
    .catch(() => scores.delete(file));
}
function updateMix() {
  if (!audio || !motor) return;
  const active = phase === "race" && !muted,
    now = audio.currentTime;
  const speed = Math.max(0, ...views.map((p) => (p.done ? 0 : p.v)));
  // A shared TV mix follows the majority of the live cameras underwater.
  if (waterFilter && course === REEF) {
    const wet = views.filter((p) => submerged(p.d) > 0.5).length / views.length;
    waterFilter.frequency.setTargetAtTime(
      18000 * Math.pow(0.12, wet),
      now,
      0.18,
    );
  }
  if (
    !playingFinal &&
    (isTimed()
      ? elapsed >= dashSeconds - 10
      : laps > 1 && drivers[0].d >= (laps - 1) * lengthOfLap) &&
    song
  ) {
    playingFinal = true;
    song.playbackRate.setTargetAtTime(1.09, now, 0.18);
    tone(1040, 0.24, 1500);
  }
  musicGain?.gain.setTargetAtTime(active ? 0.32 : 0, now, 0.05);
  motor.g.gain.setTargetAtTime(active && speed > 3 ? 0.048 : 0, now, 0.04);
  motor.osc.frequency.setTargetAtTime(
    44 + speed * 0.52 + (speed % 65) * 0.6 + Math.sin(now * 30) * 2,
    now,
    0.045,
  );
  skid.g.gain.setTargetAtTime(
    active && views.some((p) => p.charge > 0 && !p.done) ? 0.011 : 0,
    now,
    0.028,
  );
  skid.osc.frequency.setTargetAtTime(410 + Math.sin(now * 32) * 52, now, 0.025);
}
function stopMusic() {
  songId++;
  if (song) {
    song.stop();
    song = null;
  }
  updateMix();
}
