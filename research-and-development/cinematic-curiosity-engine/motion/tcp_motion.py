"""TCP R&D motion library (v0.1): pose timelines with per-segment easing, procedural walk, blinks,
camera paths. Everything is a pure function of the frame number -> deterministic, frame-accurate bakes."""
import math


# ---------------------------------------------------------------- easing
def ease(t, kind="inout"):
    t = max(0.0, min(1.0, t))
    if kind == "linear": return t
    if kind == "in": return t ** 3                                # accelerate (strikes, impacts)
    if kind == "out": return 1 - (1 - t) ** 3                     # decelerate (recoils, settles)
    if kind == "snap": return 1 - (1 - t) ** 5                    # very fast out (flinch)
    if kind == "back":                                            # slight overshoot then settle
        c = 1.70158; u = t - 1; return 1 + (c + 1) * u ** 3 + c * u ** 2
    return t * t * (3 - 2 * t) if kind == "smooth" else (4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2)


def lerp(a, b, t):
    if isinstance(a, tuple): return tuple(x + (y - x) * t for x, y in zip(a, b))
    return a + (b - a) * t


class Timeline:
    """Keys: (frame, dict, ease_into_this_key). Values may be numbers or tuples; missing keys fall back to `base`."""
    def __init__(self, base): self.base = base; self.keys = []

    def key(self, frame, values, ease_kind="inout"):
        self.keys.append((frame, {**self.base, **values}, ease_kind)); self.keys.sort(key=lambda k: k[0]); return self

    def at(self, f):
        ks = self.keys
        if not ks: return dict(self.base)
        if f <= ks[0][0]: return dict(ks[0][1])
        if f >= ks[-1][0]: return dict(ks[-1][1])
        for (fa, va, _), (fb, vb, eb) in zip(ks, ks[1:]):
            if fa <= f <= fb:
                t = ease((f - fa) / (fb - fa), eb)
                out = {}
                for k in set(va) | set(vb):
                    x, y = va.get(k, self.base.get(k)), vb.get(k, self.base.get(k))
                    if x is None: x = tuple(0.0 for _ in y) if isinstance(y, tuple) else 0.0   # absent = rest
                    if y is None: y = tuple(0.0 for _ in x) if isinstance(x, tuple) else 0.0
                    out[k] = lerp(x, y, t)
                return out


def add_rot(pose, bone, d):
    r = pose.get(bone, (0.0, 0.0, 0.0)); pose[bone] = tuple(x + y for x, y in zip(r, d))


# ---------------------------------------------------------------- walk
class Walk:
    """Foot plan: list of steps (side, start_frame, frames, from_xy, to_xy). Rest ankle height 0.095.
    Returns per frame: foot positions/pitch for both feet and a hips offset (sway, bob, travel)."""
    ANKLE_Z = 0.095

    def __init__(self, start_L, start_R, steps, lift=0.075):
        self.start = {"L": start_L, "R": start_R}; self.steps = steps; self.lift = lift

    def foot(self, side, f):
        pos = self.start[side]; pitch = 0.0; z = 0.0; last_land = None
        for s, f0, n, a, b in self.steps:
            if s != side: continue
            if f < f0: break
            t = (f - f0) / n
            if t >= 1:
                pos = b; last_land = f0 + n; continue
            e = ease(t, "smooth")
            pos = (a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e)
            z = self.lift * math.sin(math.pi * t) ** 1.2
            pitch = -20 * math.sin(math.pi * min(1, t / 0.45)) if t < 0.45 else 15 * math.sin(math.pi / 2 * (t - 0.45) / 0.55)
            return pos, z, pitch
        if last_land is not None and f - last_land < 4:                       # heel-strike -> foot flat
            pitch = 15 * (1 - ease((f - last_land) / 4, "out"))
        return pos, z, pitch

    def hips(self, f):
        (lx, ly), _, _ = self.foot("L", f); (rx, ry), _, _ = self.foot("R", f)
        travel_y = (ly + ry) / 2
        swinging = [s for s in self.steps if s[1] <= f < s[1] + s[2]]
        bob = 0.0; sway = 0.0
        if swinging:
            s, f0, n, _, _ = swinging[0]; t = (f - f0) / n
            bob = -0.028 + 0.022 * math.sin(math.pi * t)                     # low at contact, high at passing
            sway = 0.014 * (-1 if s == "L" else 1) * math.sin(math.pi * t)  # over the stance foot
        return sway, bob, travel_y, (ly - ry)


# ---------------------------------------------------------------- blinks
def blink(f, frames, width=5):
    v = 0.0
    for b in frames:
        d = abs(f - b)
        if d < width / 2: v = max(v, 1 - d / (width / 2))
    return v
