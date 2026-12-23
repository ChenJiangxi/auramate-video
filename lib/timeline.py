#!/usr/bin/env python3
"""Single source for audio-driven absolute frame boundaries.

Every consumer uses the same rounding rule: round each absolute boundary once,
then derive the beat's frame count from adjacent boundaries. No per-beat ceil.
"""
import argparse
import hashlib
import json
import os
import subprocess


def sha256(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def audio_duration(path):
    value = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', path,
    ], text=True).strip()
    seconds = float(value)
    if seconds <= 0:
        raise ValueError(f'音频时长无效: {path}')
    return seconds


def boundary_frames(speech_durations, gap, fps):
    frames = []
    cursor = 0.0
    previous = 0
    for speech in speech_durations:
        start = round(cursor * fps)
        speech_end = round((cursor + speech) * fps)
        end = round((cursor + speech + gap) * fps)
        if end <= previous:
            raise ValueError('音频 + GAP 小于一帧，无法分配整帧画面')
        frames.append((start, speech_end, end))
        previous = end
        cursor += speech + gap
    return frames


def build_timeline(clips_path, audio_dir, gap, fps=30):
    raw = open(clips_path, 'rb').read()
    clips = json.loads(raw)
    speeches = [audio_duration(os.path.join(audio_dir, c['name'] + '.mp3')) for c in clips]
    boundaries = boundary_frames(speeches, gap, fps)
    scenes = []
    for clip, speech, (start, speech_end, end) in zip(clips, speeches, boundaries):
        scenes.append({
            'name': clip['name'], 'start': start / fps, 'end': end / fps,
            'speechStart': start / fps, 'speechEnd': speech_end / fps,
            'speechDuration': speech, 'duration': (end - start) / fps,
            'frames': end - start,
        })
    return {
        'version': 1, 'clips_sha256': hashlib.sha256(raw).hexdigest(),
        'gap': gap, 'fps': fps, 'duration': boundaries[-1][2] / fps if boundaries else 0,
        'frames': boundaries[-1][2] if boundaries else 0,
        'audio': {c['name']: sha256(os.path.join(audio_dir, c['name'] + '.mp3')) for c in clips},
        'scenes': scenes,
    }


def legacy_durations(durations, fps):
    # Compatibility with build-vertical.sh's existing output format.
    cumulative = 0.0
    previous = 0
    output = []
    naive = 0.0
    worst = 0.0
    for duration in durations:
        cumulative += duration
        frame = round(cumulative * fps)
        output.append((frame - previous) / fps)
        previous = frame
        naive += -(-duration * fps // 1) / fps
        worst = max(worst, abs(naive - cumulative))
    print(' '.join(f'{value:.6f}' for value in output))
    print(f'{worst * 1000:.0f}')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--durations', nargs='+', type=float)
    parser.add_argument('--clips')
    parser.add_argument('--audio-dir')
    parser.add_argument('--gap', type=float, default=0.25)
    parser.add_argument('--fps', type=float, default=30)
    args = parser.parse_args()
    if args.durations is not None:
        legacy_durations(args.durations, args.fps)
        return
    if not args.clips or not args.audio_dir:
        parser.error('--clips 与 --audio-dir 必须同时提供，或使用 --durations')
    result = build_timeline(args.clips, args.audio_dir, args.gap, args.fps)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
