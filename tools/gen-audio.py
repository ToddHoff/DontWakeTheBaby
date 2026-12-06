#!/usr/bin/env python3
"""Generate playful Rock-a-bye Baby storybook soundtrack & punchy cartoon SFX (.mp3)."""
import math
import os
import random
import struct
import subprocess
import wave

SR = 44100
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "audio")
os.makedirs(OUT_DIR, exist_ok=True)


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def write_mp3(name, samples, bitrate="112"):
    wav_path = os.path.join(OUT_DIR, f".tmp_{name}.wav")
    mp3_path = os.path.join(OUT_DIR, f"{name}.mp3")
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.90 / peak if peak > 0.90 else 1.0
    pcm = bytearray()
    for s in samples:
        v = int(clamp(s * scale) * 32767)
        pcm += struct.pack("<h", v)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm)
    subprocess.run(
        ["lame", "--silent", "-b", bitrate, "--cbr", wav_path, mp3_path],
        check=True,
    )
    os.remove(wav_path)
    sz = os.path.getsize(mp3_path)
    print(f"  {name}.mp3  ({sz / 1024:.1f} KB, {len(samples) / SR:.2f}s)")


def lowpass(buf, cutoff_hz):
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = [0.0] * len(buf)
    y = 0.0
    for i, x in enumerate(buf):
        y += alpha * (x - y)
        out[i] = y
    return out


def simple_reverb(buf, delays_ms=(31, 59, 89), decay=0.16):
    out = list(buf)
    n = len(buf)
    for d_ms in delays_ms:
        d = int(SR * d_ms / 1000.0)
        for i in range(d, n):
            out[i] += out[i - d] * decay
    return out


def note_freq(midi):
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def add_marimba(buf, start_s, midi, dur_s, amp=0.34):
    """Warm wooden marimba with crisp mallet strike + sparkling celesta overtone."""
    f = note_freq(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        atk = min(1.0, t / 0.004)
        body = math.sin(2 * math.pi * f * t) * math.exp(-t * 5.2)
        wood = 0.32 * math.sin(2 * math.pi * f * 3.98 * t) * math.exp(-t * 24.0)
        spark = 0.22 * math.sin(2 * math.pi * f * 2.0 * t) * math.exp(-t * 8.5)
        buf[idx] += (body + wood + spark) * atk * amp


def add_pizz(buf, start_s, midi, dur_s=0.28, amp=0.18):
    """Playful bouncy pizzicato string pluck (mischievous cartoon stealth waltz)."""
    f = note_freq(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        atk = min(1.0, t / 0.005)
        env = atk * math.exp(-t * 11.5)
        s = (
            1.0 * math.sin(2 * math.pi * f * t)
            + 0.48 * math.sin(2 * math.pi * f * 2 * t) * math.exp(-t * 6)
            + 0.22 * math.sin(2 * math.pi * f * 3 * t) * math.exp(-t * 12)
        )
        buf[idx] += s * env * amp


def add_upright_bass(buf, start_s, midi, dur_s=0.55, amp=0.32):
    """Warm bouncy acoustic upright bass pluck."""
    f = note_freq(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        atk = min(1.0, t / 0.008)
        env = atk * math.exp(-t * 5.8)
        # Tiny downward pitch settle like a real plucked string
        f_inst = f * (1.0 + 0.015 * math.exp(-t * 35))
        s = (
            1.0 * math.sin(2 * math.pi * f_inst * t)
            + 0.36 * math.sin(2 * math.pi * f_inst * 2 * t) * math.exp(-t * 9)
        )
        buf[idx] += s * env * amp


def add_clarinet(buf, start_s, midi, dur_s, amp=0.16):
    """Warm playful woodwind counter-melody (odd harmonics + soft vibrato)."""
    f = note_freq(midi)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        u = k / max(1, n)
        env = min(1.0, t / 0.03) * min(1.0, (dur_s - t) / 0.05) * (0.85 + 0.15 * math.sin(math.pi * u))
        vib = 1.0 + 0.005 * math.sin(2 * math.pi * 5.5 * t)
        s = (
            0.85 * math.sin(2 * math.pi * f * vib * t)
            + 0.28 * math.sin(2 * math.pi * f * 3 * vib * t)
            + 0.10 * math.sin(2 * math.pi * f * 5 * vib * t)
        )
        buf[idx] += s * env * amp


def add_brush_tick(buf, start_s, accent=False, rng=None):
    i0 = int(start_s * SR)
    dur = 0.055 if accent else 0.04
    n = int(dur * SR)
    r = rng or random.Random(7)
    amp = 0.09 if accent else 0.055
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        env = math.exp(-t * 55)
        click = math.sin(2 * math.pi * (1650 if accent else 1150) * t) * 0.35
        buf[idx] += (r.uniform(-1, 1) * 0.65 + click) * env * amp


def add_celesta_lead(buf, start_s, midi, dur_s, amp=0.44):
    """Bright, crystal-clear storybook celesta + music-box bell lead."""
    f = note_freq(midi)
    i0 = int(start_s * SR)
    n = int((dur_s + 0.25) * SR)
    for k in range(n):
        idx = i0 + k
        if idx >= len(buf):
            break
        t = k / SR
        atk = min(1.0, t / 0.005)
        decay = math.exp(-t * 2.4) if t <= dur_s else math.exp(-dur_s * 2.4) * math.exp(-(t - dur_s) * 10.0)
        s = (
            1.00 * math.sin(2 * math.pi * f * t)
            + 0.34 * math.sin(2 * math.pi * f * 2.0 * t) * math.exp(-t * 3.8)
            + 0.16 * math.sin(2 * math.pi * f * 3.0 * t) * math.exp(-t * 6.5)
            + 0.08 * math.sin(2 * math.pi * f * 4.0 * t) * math.exp(-t * 10.0)
        )
        buf[idx] += s * atk * decay * amp


def gen_rockabye_soundtrack():
    """Authentic Effie I. Canning (1886) 'Rock-a-bye Baby' melody in playful 3/4 storybook waltz (Eb major)."""
    beat = 0.38  # Lively whimsical waltz (~158 BPM)
    bar = beat * 3
    total_bars = 16
    total_s = total_bars * bar
    buf = [0.0] * int(total_s * SR)
    rng = random.Random(101)
    tr = 3  # Transpose C major -> Eb major (warm, sparkling celesta sweet spot: G4..Ab5)

    # Authentic Rock-a-bye Baby melody in C major (+tr -> Eb major):
    # E4=64, F4=65, G4=67, A4=69, B4=71, C5=72, D5=74, E5=76, F5=77
    melody = [
        # "Rock-a-bye ba-by, on the tree-top"
        (0.0,  64, 1.45), (1.5,  67, 0.50), (2.0,  76, 1.00),
        (3.0,  74, 1.00), (4.0,  72, 1.90),
        (6.0,  64, 1.00), (7.0,  67, 1.00), (8.0,  72, 1.00),
        (9.0,  71, 2.75),
        # "When the wind blows, the cra-dle will rock"
        (12.0, 65, 1.45), (13.5, 67, 0.50), (14.0, 77, 1.00),
        (15.0, 76, 1.85), (17.0, 74, 0.95),
        (18.0, 74, 1.00), (19.0, 72, 1.00), (20.0, 69, 1.00),
        (21.0, 67, 2.75),
        # "When the bough breaks, the cra-dle will fall"
        (24.0, 64, 1.45), (25.5, 67, 0.50), (26.0, 76, 1.00),
        (27.0, 74, 1.85), (29.0, 72, 0.95),
        (30.0, 64, 1.00), (31.0, 67, 1.00), (32.0, 72, 1.00),
        (33.0, 71, 2.75),
        # "Down will come ba-by, cra-dle and all"
        (36.0, 67, 1.00), (37.0, 72, 1.00), (38.0, 77, 1.00),
        (39.0, 76, 1.85), (41.0, 72, 0.95),
        (42.0, 74, 1.00), (43.0, 69, 1.00), (44.0, 71, 1.00),
        (45.0, 72, 2.75),
    ]

    # Gentle bouncy oom-pah-pah waltz chords in C major (+tr -> Eb major)
    # C=[60,64,67], G7=[59,62,65], F=[60,65,69]
    bars = [
        (48, [60, 64, 67]), (43, [60, 64, 67]), (48, [60, 64, 67]), (43, [59, 62, 65]),
        (43, [59, 62, 65]), (47, [59, 62, 65]), (43, [59, 62, 65]), (48, [60, 64, 67]),
        (48, [60, 64, 67]), (43, [60, 64, 67]), (48, [60, 64, 67]), (43, [59, 62, 65]),
        (41, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 65]), (48, [60, 64, 67]),
    ]

    for b_idx, (bass, chord) in enumerate(bars):
        t0 = b_idx * bar
        add_upright_bass(buf, t0, bass + tr, 0.58, 0.24)
        for c_midi in chord:
            add_pizz(buf, t0 + beat, c_midi + tr - 12, 0.22, 0.085)
            add_pizz(buf, t0 + beat * 2, c_midi + tr - 12, 0.20, 0.075)
        add_brush_tick(buf, t0 + beat, accent=True, rng=rng)
        add_brush_tick(buf, t0 + beat * 2, accent=False, rng=rng)

    for bpos, midi, dur in melody:
        t0 = bpos * beat
        # Crystal-clear prominent lead melody!
        add_celesta_lead(buf, t0, midi + tr, dur * beat, 0.44)
        add_marimba(buf, t0, midi + tr, dur * beat * 0.95, 0.22)

    buf = simple_reverb(buf, (29, 53, 83), 0.14)
    fade = int(0.03 * SR)
    for i in range(fade):
        w = i / fade
        buf[i] *= w
        buf[-1 - i] *= w
    write_mp3("lullaby", buf, bitrate="112")


def gen_pillow_whack():
    """Juicy slapstick Pillow-Bat WHOMP-SMACK with brisk feather burst!"""
    dur = 0.28
    n = int(dur * SR)
    rng = random.Random(202)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        # Punchy sub-thump sweeping 210Hz -> 72Hz
        f = 72 + 150 * math.exp(-t * 28)
        thump = math.sin(2 * math.pi * f * t) * math.exp(-t * 14) * 0.85
        # Crisp comedic smack transient + soft feather puff
        smack = math.sin(2 * math.pi * 680 * t) * math.exp(-t * 55) * 0.42
        puff = rng.uniform(-1, 1) * math.exp(-t * 18) * 0.46
        buf[i] = thump + smack + puff
    buf = lowpass(buf, 2900)
    write_mp3("pillow_whack", buf, bitrate="96")


def gen_trampoline_boing():
    """Classic hilarious elastic cartoon BOIOIOING for Rainbow Cloud Trampoline!"""
    dur = 0.46
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        wobble = 42 * math.sin(2 * math.pi * 24 * t) * math.exp(-t * 5.0)
        f = 165 + 240 * (1 - math.exp(-t * 12)) + wobble
        env = min(1.0, t / 0.008) * math.exp(-t * 5.8)
        s = math.sin(2 * math.pi * f * t) * 0.72 + math.sin(2 * math.pi * f * 2 * t) * 0.26
        buf[i] = s * env
    write_mp3("pillow_bounce", buf, bitrate="96")


def gen_pinball_combo():
    """Bright juicy rising pinball marimba chime for chain-reaction knockouts!"""
    dur = 0.42
    buf = [0.0] * int(dur * SR)
    add_marimba(buf, 0.0, 74, 0.26, 0.44)
    add_marimba(buf, 0.065, 79, 0.30, 0.46)
    add_marimba(buf, 0.13, 86, 0.28, 0.44)
    buf = simple_reverb(buf, (23, 43), 0.16)
    write_mp3("silent_save", buf, bitrate="96")


def gen_bubble_shoot():
    """Playful bubbly Fairy Bubble Blaster bloop!"""
    dur = 0.22
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        f = 280 + 520 * (u ** 1.4)
        env = math.sin(math.pi * u) ** 0.7
        buf[i] = (math.sin(2 * math.pi * f * t) * 0.78 + math.sin(2 * math.pi * f * 2 * t) * 0.22) * env
    write_mp3("bubble_shoot", buf, bitrate="96")


def gen_boss_roar():
    """Comical dramatic fairytale brass fanfare when a Boss enters!"""
    dur = 0.85
    n = int(dur * SR)
    buf = [0.0] * n
    for start, dur_n, midi in [(0.0, 0.20, 53), (0.18, 0.20, 56), (0.36, 0.48, 52)]:
        f = note_freq(midi)
        i0 = int(start * SR)
        pn = int(dur_n * SR)
        for k in range(pn):
            idx = i0 + k
            if idx >= n:
                break
            t = k / SR
            env = min(1.0, t / 0.015) * math.exp(-t * 3.2)
            s = (
                0.6 * math.sin(2 * math.pi * f * t)
                + 0.38 * math.sin(2 * math.pi * f * 2 * t)
                + 0.24 * math.sin(2 * math.pi * f * 3 * t)
                + 0.14 * math.sin(2 * math.pi * f * 4 * t)
            )
            buf[idx] += s * env * 0.7
    buf = lowpass(buf, 2200)
    write_mp3("boss_roar", buf, bitrate="96")


def gen_pillow_toss():
    dur = 0.22
    n = int(dur * SR)
    rng = random.Random(22)
    noise = [rng.uniform(-1, 1) * math.sin(math.pi * (i / n)) ** 1.3 for i in range(n)]
    buf = lowpass(noise, 1500)
    for i in range(n):
        t = i / SR
        f = 240 + 300 * (t / dur)
        buf[i] = buf[i] * 0.6 + math.sin(2 * math.pi * f * t) * math.exp(-t * 14) * 0.26
    write_mp3("pillow_toss", buf, bitrate="96")


def gen_grab():
    dur = 0.14
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        f = 340 + 380 * (t / dur)
        env = min(1.0, t / 0.005) * math.exp(-t * 26)
        buf[i] = (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(4 * math.pi * f * t)) * env
    write_mp3("grab", buf, bitrate="96")


def gen_fling():
    dur = 0.24
    n = int(dur * SR)
    rng = random.Random(33)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.15
        f = 580 - 330 * u
        buf[i] = (math.sin(2 * math.pi * f * t) * 0.35 + rng.uniform(-1, 1) * 0.58) * env
    buf = lowpass(buf, 2400)
    write_mp3("fling", buf, bitrate="96")


def gen_alarm_clang():
    dur = 0.52
    n = int(dur * SR)
    buf = [0.0] * n
    partials = [(1046, 0.5), (1568, 0.38), (2217, 0.28), (2960, 0.2)]
    for i in range(n):
        t = i / SR
        strike = 0.55 + 0.45 * abs(math.sin(2 * math.pi * 13.5 * t))
        env = min(1.0, t / 0.006) * math.exp(-t * 4.5) * strike
        buf[i] = sum(a * math.sin(2 * math.pi * f * t) for f, a in partials) * env
    write_mp3("alarm_clang", buf, bitrate="96")


def gen_impact_thud():
    dur = 0.38
    n = int(dur * SR)
    rng = random.Random(44)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        f1 = 155 * math.exp(-t * 4.0) + 72
        metal = (
            math.sin(2 * math.pi * 415 * t) * 0.35
            + math.sin(2 * math.pi * 622 * t) * 0.25
        ) * math.exp(-t * 10.0)
        body = math.sin(2 * math.pi * f1 * t) * math.exp(-t * 11.0) * 0.72
        crack = rng.uniform(-1, 1) * math.exp(-t * 28.0) * 0.45
        buf[i] = body + metal + crack
    buf = lowpass(buf, 3400)
    write_mp3("impact_thud", buf, bitrate="96")


def gen_pop():
    dur = 0.14
    n = int(dur * SR)
    rng = random.Random(55)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        f = 620 * math.exp(-t * 24) + 210
        env = math.exp(-t * 32)
        buf[i] = (math.sin(2 * math.pi * f * t) * 0.78 + rng.uniform(-1, 1) * math.exp(-t * 55) * 0.4) * env
    write_mp3("pop", buf, bitrate="96")


def gen_bird_squawk():
    dur = 0.36
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        f = 780 + 360 * math.sin(math.pi * u) - 240 * u + 45 * math.sin(2 * math.pi * 34 * t)
        env = math.sin(math.pi * u) ** 0.8 * math.exp(-t * 2.2)
        buf[i] = (math.sin(2 * math.pi * f * t) * 0.6 + math.sin(2 * math.pi * f * 2 * t) * 0.3) * env
    buf = lowpass(buf, 2800)
    write_mp3("bird_squawk", buf, bitrate="96")


def gen_baby_stir():
    dur = 0.34
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        f = 410 + 135 * math.sin(math.pi * u) + 12 * math.sin(2 * math.pi * 6 * t)
        env = math.sin(math.pi * u) ** 1.3
        buf[i] = (math.sin(2 * math.pi * f * t) * 0.72 + math.sin(2 * math.pi * f * 2 * t) * 0.22) * env
    buf = lowpass(buf, 1600)
    write_mp3("baby_stir", buf, bitrate="96")


def biquad_bandpass(buf, freq_hz, q=4.5):
    """Second-order resonant bandpass filter (vocal tract formant resonator)."""
    w0 = 2.0 * math.pi * freq_hz / SR
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    a0 = 1.0 + alpha
    b0 = alpha / a0
    b2 = -alpha / a0
    a1 = (-2.0 * cos_w0) / a0
    a2 = (1.0 - alpha) / a0
    out = [0.0] * len(buf)
    x1 = x2 = y1 = y2 = 0.0
    for i, x0 in enumerate(buf):
        y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x0
        y2, y1 = y1, y0
        out[i] = y0
    return out


def gen_baby_cry():
    """Unmistakable expressive cartoon infant wail ('WAAAAH! *gasp* WAA-HAAAH! WAAAH!') using infant vocal formants."""
    dur = 2.15
    n = int(dur * SR)
    rng = random.Random(707)
    raw_voice = [0.0] * n
    raw_breath = [0.0] * n

    # 3 classic infant crying bursts: (start_s, dur_s, f_start, f_peak, f_end, amp)
    wails = [
        (0.11, 0.62, 470.0, 625.0, 415.0, 1.00),  # Big startled "WAAAAAH!"
        (0.86, 0.58, 500.0, 650.0, 405.0, 0.96),  # Second loud "WAA-HAAAAH!"
        (1.56, 0.50, 460.0, 560.0, 365.0, 0.78),  # Trailing sob "Waaah-huh..."
    ]

    # Sharp little hitching inhale gasps right before each wail
    gasps = [(0.00, 0.10, 0.34), (0.74, 0.11, 0.40), (1.45, 0.10, 0.30)]
    for g_start, g_dur, g_amp in gasps:
        i0 = int(g_start * SR)
        gn = int(g_dur * SR)
        for k in range(gn):
            idx = i0 + k
            if idx >= n:
                break
            u = k / max(1, gn)
            env = math.sin(math.pi * u) ** 1.1
            # Slight vocalized squeaky inhale pitch + airy hiss
            squeak = math.sin(2 * math.pi * (820 + 260 * u) * (k / SR)) * 0.25
            raw_breath[idx] += (rng.uniform(-1, 1) * 0.85 + squeak) * env * g_amp

    # Glottal pulse train with infant cry pitch contour, emotional tremor, & mild vocal strain
    for start, pdur, f_s, f_p, f_e, amp in wails:
        i0 = int(start * SR)
        pn = int(pdur * SR)
        phase = 0.0
        for k in range(pn):
            idx = i0 + k
            if idx >= n:
                break
            t = k / SR
            u = k / max(1, pn)
            # Pitch arcs rapidly UP on onset ("Waa-AAH"), quavers at peak, then falls at end
            if u < 0.22:
                q = u / 0.22
                f = f_s + (f_p - f_s) * (1.0 - (1.0 - q) ** 2)
            else:
                q = (u - 0.22) / 0.78
                f = f_p + (f_e - f_p) * (q ** 1.25)
            # Crying vibrato + rapid sobbing flutter
            vib = 19.0 * math.sin(2 * math.pi * 8.2 * t) + 7.5 * math.sin(2 * math.pi * 21.0 * t)
            f_inst = max(220.0, f + vib)
            phase += f_inst / SR
            phase -= math.floor(phase)

            # Soft-clipped glottal pulse (rich in harmonics for formant filtering)
            # Sharp closing edge gives realistic human/infant vocal buzz
            g_wave = math.sin(2 * math.pi * phase) + 0.65 * math.sin(4 * math.pi * phase) + 0.45 * math.sin(6 * math.pi * phase)
            g_wave += 0.32 * math.sin(8 * math.pi * phase) + 0.22 * math.sin(10 * math.pi * phase) + 0.14 * math.sin(12 * math.pi * phase)
            # Mild sobbing amplitude tremor ("wa-ha-ha-aaah")
            tremor = 0.86 + 0.14 * math.sin(2 * math.pi * 10.5 * t)
            # Quick opening envelope ("W-" glide into "-AAAAH")
            atk = min(1.0, u / 0.09)
            rel = min(1.0, (1.0 - u) / 0.16)
            env = (atk ** 0.7) * (rel ** 0.8) * tremor * amp
            # Add tiny vocal breathiness/raspy aspiration
            rasp = rng.uniform(-1, 1) * 0.10
            raw_voice[idx] += (g_wave * 0.42 + rasp) * env

    # Infant vocal tract formant bank for open crying "/æ/ - /ɑ/" ("WAAAAH!")
    # Infant formants sit ~1.45x higher than adults: F1~1120Hz, F2~2450Hz, F3~3750Hz
    f1 = biquad_bandpass(raw_voice, 1120.0, q=3.8)
    f2 = biquad_bandpass(raw_voice, 2450.0, q=4.8)
    f3 = biquad_bandpass(raw_voice, 3750.0, q=5.5)
    body = lowpass(raw_voice, 750.0)
    breath = biquad_bandpass(raw_breath, 1750.0, q=2.2)

    buf = [0.0] * n
    for i in range(n):
        v = body[i] * 0.28 + f1[i] * 1.35 + f2[i] * 0.95 + f3[i] * 0.42 + breath[i] * 0.55
        # Subtle warm saturation for lively presence
        buf[i] = math.tanh(v * 1.45)

    buf = simple_reverb(buf, (19, 37), 0.10)
    write_mp3("baby_cry", buf, bitrate="112")


def gen_level_clear():
    dur = 1.4
    buf = [0.0] * int(dur * SR)
    for t0, m, d in [(0.0, 65, 0.32), (0.10, 69, 0.32), (0.20, 72, 0.35), (0.31, 77, 0.60), (0.48, 81, 0.80)]:
        add_marimba(buf, t0, m, d, 0.42)
    add_upright_bass(buf, 0.0, 53, 0.9, 0.26)
    add_upright_bass(buf, 0.31, 60, 0.9, 0.22)
    buf = simple_reverb(buf, (31, 61, 97), 0.20)
    write_mp3("level_clear", buf, bitrate="96")


def gen_coin_upgrade():
    dur = 0.34
    buf = [0.0] * int(dur * SR)
    add_marimba(buf, 0.0, 77, 0.20, 0.45)
    add_marimba(buf, 0.075, 84, 0.26, 0.48)
    buf = simple_reverb(buf, (23, 47), 0.14)
    write_mp3("coin_upgrade", buf, bitrate="96")


def gen_clock_bong():
    dur = 1.1
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.01) * math.exp(-t * 2.5)
        buf[i] = (
            0.55 * math.sin(2 * math.pi * 220 * t)
            + 0.34 * math.sin(2 * math.pi * 440 * t)
            + 0.26 * math.sin(2 * math.pi * 528 * t)
            + 0.20 * math.sin(2 * math.pi * 659 * t)
        ) * env
    buf = simple_reverb(buf, (43, 89), 0.20)
    write_mp3("clock_bong", buf, bitrate="96")


def gen_frog_ribbit():
    dur = 0.40
    n = int(dur * SR)
    buf = [0.0] * n
    for start, pdur, f0, f1 in [(0.02, 0.13, 175, 420), (0.19, 0.17, 195, 510)]:
        i0 = int(start * SR)
        pn = int(pdur * SR)
        for k in range(pn):
            idx = i0 + k
            if idx >= n:
                break
            t = k / SR
            u = k / pn
            f = f0 + (f1 - f0) * (u ** 0.8)
            pulse = 0.55 + 0.45 * math.sin(2 * math.pi * 46 * t)
            env = math.sin(math.pi * u) ** 0.85 * pulse
            buf[idx] += (math.sin(2 * math.pi * f * t) * 0.65 + math.sin(2 * math.pi * f * 2 * t) * 0.35) * env
    buf = lowpass(buf, 1700)
    write_mp3("frog_ribbit", buf, bitrate="96")


def gen_wolf_huff():
    dur = 0.60
    n = int(dur * SR)
    rng = random.Random(88)
    buf = lowpass([rng.uniform(-1, 1) for _ in range(n)], 980)
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.15
        whoosh = math.sin(2 * math.pi * (160 + 180 * math.sin(math.pi * u)) * t) * 0.22
        buf[i] = (buf[i] * 0.95 + whoosh) * env
    write_mp3("wolf_huff", buf, bitrate="96")


def gen_magic_harp():
    dur = 0.90
    buf = [0.0] * int(dur * SR)
    for idx, m in enumerate([65, 69, 72, 74, 77, 81, 84, 89]):
        add_marimba(buf, idx * 0.052, m, 0.50, 0.34)
    buf = simple_reverb(buf, (31, 61, 97), 0.22)
    write_mp3("magic_harp", buf, bitrate="96")


if __name__ == "__main__":
    print("Generating Rock-a-bye Baby soundtrack & slapstick SFX...")
    gen_rockabye_soundtrack()
    gen_pillow_whack()
    gen_trampoline_boing()
    gen_pinball_combo()
    gen_bubble_shoot()
    gen_boss_roar()
    gen_pillow_toss()
    gen_grab()
    gen_fling()
    gen_alarm_clang()
    gen_impact_thud()
    gen_pop()
    gen_bird_squawk()
    gen_baby_stir()
    gen_baby_cry()
    gen_level_clear()
    gen_coin_upgrade()
    gen_clock_bong()
    gen_frog_ribbit()
    gen_wolf_huff()
    gen_magic_harp()
    print("Done.")
