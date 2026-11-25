"""Offline OpenCV video preprocessing & signing segment extractor for SaarAI (/ml).

Usage:
    python ml/pipelines/extract_video_features.py path/to/lecture.mp4 --fps 25 --out frames/
"""

import argparse
import json
import os
import cv2
import numpy as np


def extract_frames_and_motion(video_path: str, target_fps: int = 25, out_dir: str | None = None):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open video: {video_path}")

    src_fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    step = max(1, int(round(src_fps / max(1, target_fps))))

    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    saved = 0
    idx = 0
    prev_gray = None
    motion_timeline = []

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if idx % step == 0:
            timestamp_ms = int((idx / src_fps) * 1000)
            resized = cv2.resize(frame, (256, 256), interpolation=cv2.INTER_AREA)
            gray = cv2.GaussianBlur(cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY), (15, 15), 0)

            ratio = 0.0
            if prev_gray is not None:
                diff = cv2.absdiff(prev_gray, gray)
                _, thresh = cv2.threshold(diff, 20, 255, cv2.THRESH_BINARY)
                ratio = round(float(np.count_nonzero(thresh)) / float(thresh.size), 4)
            prev_gray = gray
            motion_timeline.append({"timestamp_ms": timestamp_ms, "motion_ratio": ratio})

            if out_dir:
                cv2.imwrite(os.path.join(out_dir, f"frame_{saved:06d}.jpg"), resized)
            saved += 1

        idx += 1

    cap.release()
    return {
        "video": video_path,
        "source_fps": round(src_fps, 2),
        "extracted_frames": saved,
        "motion_timeline": motion_timeline[:200],
    }


def main():
    parser = argparse.ArgumentParser(description="OpenCV frame & motion extractor for SaarAI")
    parser.add_argument("video", help="Path to MP4/MOV video file")
    parser.add_argument("--fps", type=int, default=25, help="Target sampling FPS")
    parser.add_argument("--out", default=None, help="Optional directory to save 256x256 RGB frames")
    args = parser.parse_args()

    report = extract_frames_and_motion(args.video, target_fps=args.fps, out_dir=args.out)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
