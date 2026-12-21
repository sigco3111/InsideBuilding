"""Bake the game rig's 28 scalar controls from the project's Mixamo examples.
Run python tools/mocap.py in InsideBuilding. Requires NumPy. Only the reduced,
retargeted pose curves are packed in the game. See README for source credits.
"""
import json
import struct
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'build' / 'cast-input'
FILES = [
    ('walk', 'Walking', 'mixamo.com'),
    ('walkAlt', 'Xbot', 'walk'),
    ('run', 'Xbot', 'run'),
    ('idle', 'Xbot', 'idle'),
    ('sit', 'Sitting_Clap', 'mixamo.com'),
    ('agree', 'Xbot', 'agree'),
    ('headShake', 'Xbot', 'headShake'),
    ('catwalk', 'Catwalk_Walking', 'mixamo.com'),
]
MOVING = {'walk', 'walkAlt', 'run', 'catwalk'}
REACTION = {'agree', 'headShake'}


def normalized(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def rotation(q):
    x, y, z, w = normalized(q).T
    return np.stack([1-2*(y*y+z*z), 2*(x*y-w*z), 2*(x*z+w*y),
                     2*(x*y+w*z), 1-2*(x*x+z*z), 2*(y*z-w*x),
                     2*(x*z-w*y), 2*(y*z+w*x), 1-2*(x*x+y*y)],
                    axis=-1).reshape((-1, 3, 3))


def xyz(m):
    """Intrinsic XYZ, matching THREE.Euler."""
    return np.column_stack((np.arctan2(-m[:, 1, 2], m[:, 2, 2]),
                            np.arcsin(m[:, 0, 2].clip(-1, 1)),
                            np.arctan2(-m[:, 0, 1], m[:, 0, 0])))


def extract(file, action):
    raw = (SOURCE / (file + '.glb')).read_bytes()
    size = int.from_bytes(raw[12:16], 'little')
    data = json.loads(raw[20:20+size])
    buf = raw[28+size:]
    anim = next(a for a in data['animations'] if a['name'] == action)

    def values(index):
        a = data['accessors'][index]
        view = data['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        assert a['componentType'] == 5126 and view.get('byteStride', n*4) == n*4
        start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(buf, '<f4', a['count']*n, start).reshape(-1, n).astype(float)

    tracks = {}
    times = max((values(s['input'])[:, 0] for s in anim['samplers']), key=len)
    for ch in anim['channels']:
        t = ch['target']
        s = anim['samplers'][ch['sampler']]
        arr = values(s['output'])
        if len(arr) != len(times):
            if not np.allclose(arr, arr[0], atol=1.e-4):
                raise ValueError('Nonconstant reduced time track')
            arr = np.broadcast_to(arr[:1], (len(times), arr.shape[-1]))
        tracks[t['node'], t['path']] = arr

    # Work in the scene's +Y up, +Z forward frame. Mixamo GLBs use different
    # exporter conventions for bone axes, root rotation and centimetre scale.
    points, orient = {}, {}

    def visit(i, parent):
        node = data['nodes'][i]
        name = node['name'].split(':')[-1]

        def prop(path, default):
            rest = np.asarray(node.get(path, default), dtype=float)
            frames = tracks.get((i, path), np.broadcast_to(rest, (len(times), len(rest))))
            return np.vstack((rest, frames))

        mat = np.tile(np.eye(4), (len(times)+1, 1, 1))
        mat[:, :3, :3] = rotation(prop('rotation', [0, 0, 0, 1])) * prop('scale', [1, 1, 1])[:, None, :]
        mat[:, :3, 3] = prop('translation', [0, 0, 0])
        world = parent @ mat
        points[name] = world[:, :3, 3]
        basis = world[:, :3, :3]
        basis = basis / np.linalg.norm(basis, axis=1, keepdims=True)
        orient[name] = basis @ basis[0].T
        for child in node.get('children', []):
            visit(child, world)

    for root in data['scenes'][0]['nodes']:
        visit(root, np.eye(4))
    return points, orient, times[-1]-times[0]


def hinge(a, b):
    return np.arccos(np.sum(a*b, axis=1).clip(-1, 1))


def limb_controls(points, orient, side):
    """Recover bone directions in chest space, then solve a YXZ shoulder
    with one flexion axis at the elbow. Upper-arm twist near a straight elbow
    is underconstrained, so rotate the flexion plane towards the sagittal axis.
    """
    prefix = 'Left' if side == 1 else 'Right'

    def axis(a, b, frame):
        v = points[prefix + b] - points[prefix + a]
        return normalized(np.einsum('nji,nj->ni', orient[frame], v))[1:]

    upper = axis('Arm', 'ForeArm', 'Spine2')
    lower = axis('ForeArm', 'Hand', 'Spine2')
    fore = -hinge(upper, lower)
    plane = normalized(lower - (np.sum(upper*lower, axis=1)[:, None] * upper))
    turn = np.arctan2(plane[:, 0], plane[:, 2])
    turn = turn.clip(-.75, .75) * np.clip((-fore-.05)/.34, 0, 1)
    c, s = np.cos(turn), np.sin(turn)
    arm = np.arctan2(-upper[:, 0]*s-upper[:, 2]*c, -upper[:, 1])
    spread = side*np.arcsin((upper[:, 0]*c-upper[:, 2]*s).clip(-1, 1))

    # Hip uses ZXY and a single X flexion axis at the knee.
    up = axis('UpLeg', 'Leg', 'Hips')
    down = axis('Leg', 'Foot', 'Hips')
    thigh = np.arctan2(-up[:, 2], -up[:, 1])
    knee = hinge(up, down)
    abduct = np.arctan2(up[:, 0], -up[:, 1])
    foot = xyz(orient[prefix+'Foot'])[1:, 0]
    return np.column_stack((arm, turn, spread, fore, thigh, knee, abduct, foot))


def retarget(name, file, action):
    p, r, duration = extract(file, action)
    hp, sp, hd = (r[k] for k in ('Hips', 'Spine2', 'Head'))
    hip = xyz(hp)[1:]
    spine = xyz(hp.transpose(0, 2, 1) @ sp)[1:]
    head = xyz(sp.transpose(0, 2, 1) @ hd)[1:]

    # Remove forward travel (the game's route planner moves the root).
    # Fit lateral displacement and rise to our ankle-to-hip length.
    path = p['Hips'][1:]
    length = (np.linalg.norm(p['LeftUpLeg'][0]-p['LeftLeg'][0]) +
              np.linalg.norm(p['LeftLeg'][0]-p['LeftFoot'][0]))
    pos = (path - np.linspace(path[0], path[-1], len(path))) * (.861/length)
    core = np.column_stack((pos, hip, spine, head))
    controls = np.column_stack([limb_controls(p, r, s) for s in (-1, 1)])
    if name in REACTION:
        core -= np.linspace(core[0], core[-1], len(core))
        controls.fill(0)
    else:
        core -= core[:-1].mean(axis=0)
    if name == 'sit':
        controls -= controls[:-1].mean(axis=0)
        controls[:, :4] = controls[:, 8:12] = 0  # Leave arms to the cup and table IK.
    data = np.column_stack((core, controls))
    return data, duration


def lowpass(data, hz, seconds):
    """Circular Gaussian smoothing without a start/end hitch."""
    sigma = hz*seconds
    r = int(np.ceil(3*sigma))
    taps = np.exp(-.5*(np.arange(-r, r+1)/sigma)**2)
    return sum(w*np.roll(data, i, axis=0)
               for i, w in enumerate(taps/taps.sum(), -r))


def to_frame(name, data, duration):
    # The imported locomotion tracks run heel-to-heel and end on a repeated
    # key. Game phase zero means +X foot forward, just starting contact.
    rate = (len(data)-1)/duration
    # Xbot's run has a small mismatch at the final elbow key.
    assert np.max(np.abs(data[0]-data[-1])) < (.10 if name == 'run' else .01)
    data[0] = (data[0] + data[-1]) * .5
    data = data[:-1].copy()
    if name in MOVING:
        data = np.roll(data, -{'walk':7, 'walkAlt':7, 'run':7, 'catwalk':8}[name], axis=0)
        # Remove the donor rig's personal resting angles and fit excursions
        # to a regular human (the example rigs vary a lot in build). Each
        # limb keeps its own motion timing, asymmetry and elbow flexion.
        # Columns: shoulder swing, twist, abduction, elbow, thigh, knee,
        # leg abduction and foot pitch in radians.
        is_run = name == 'run'
        scales = ([.68,.28,.095,.31,.67,.93,.065,1.08] if is_run else
                  [.34,.18,.055,.16,.48,.49,.044,.68])
        offsets = ([-.074,-.21,.153,-1.42,-.58,1.19,.015,.775] if is_run else
                   [.076,-.118,.106,-.334,-.122,.584,-.026,.438])
        for side,i in [(-1,12),(1,20)]:
            limb = data[:, i:i+8]
            lo, hi = limb.min(axis=0), limb.max(axis=0)
            mid = np.asarray(offsets)
            mid[[1,6]] *= side
            limb[:] = (limb - .5*(lo+hi)) * (2*np.asarray(scales) / (hi-lo)) + mid
        max_extent = [.033,.029 if not is_run else .052,.009,.052,.149,.075,
                      .145,.285,.135,.164,.167,.1]
        data[:, :12] *= np.minimum(1, max_extent/np.maximum(1e-6, np.abs(data[:, :12]).max(0)))
        data = lowpass(data, rate, .021)
    elif name == 'sit':
        # Keep only the gradual weight and gaze shifts. This suppresses the
        # fast impulse of the original hand contacts in neck and spine tracks.
        data = lowpass(data, rate, .115)
        data = data[::3]
    elif name == 'idle':
        for i in [12,20]:
            data[:,i+2] *= .56
    return data


def main():
    out = bytearray()
    for name, source, action in FILES:
        raw, seconds = retarget(name, source, action)
        motion = to_frame(name, raw, seconds)
        assert motion.shape[1] == 28 and np.isfinite(motion).all()
        assert np.max(np.abs(motion)) < 3.27
        # Four-byte clip header, then fixed point metres and radians.
        out.extend(struct.pack('<HH', len(motion), round(seconds*1000)))
        out.extend(np.rint(motion*10000).astype('<i2').tobytes())
        print('%-10s %3d frames, %.3fs' % (name, len(motion), seconds))
    (ROOT / 'src' / 'mocap.bin').write_bytes(out)
    print('Packed %d bytes' % len(out))


if __name__ == '__main__':
    main()
