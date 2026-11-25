import logging
import os
from typing import List, Optional, Tuple
import cv2
import numpy as np

from app.schemas.cv import DetectedSegment, VideoMetadata

logger = logging.getLogger(__name__)


class VideoCVService:
    """Headless OpenCV computer vision service for lecture video analysis.

    Runs inside Celery worker processes (never inside FastAPI request handlers) to:
    1. Extract exact video metadata (FPS, resolution, frame count, duration).
    2. Generate resized JPEG preview thumbnails.
    3. Detect active signing intervals via resolution-independent frame differencing.
    """

    def extract_metadata(self, video_path: str) -> VideoMetadata:
        """Read video properties using OpenCV VideoCapture."""
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video file not found: {video_path}")

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"OpenCV could not open video file: {video_path}")

        try:
            fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
            frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)

            # Fallback frame counting if container metadata omits frame count
            if frame_count <= 0:
                counted = 0
                while True:
                    ret, _ = cap.read()
                    if not ret:
                        break
                    counted += 1
                frame_count = counted

            safe_fps = fps if fps > 0 else 30.0
            duration_seconds = round(frame_count / safe_fps, 2) if frame_count > 0 else 0.0

            return VideoMetadata(
                fps=round(safe_fps, 2),
                frame_count=frame_count,
                width=width,
                height=height,
                duration_seconds=duration_seconds,
            )
        finally:
            cap.release()

    def generate_thumbnail(
        self,
        video_path: str,
        output_image_path: str,
        timestamp_sec: float = 1.0,
        max_width: int = 480,
    ) -> str:
        """Capture a resized JPEG thumbnail frame from the video."""
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video file not found: {video_path}")

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"OpenCV could not open video file: {video_path}")

        try:
            fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
            frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

            target_frame = int(fps * max(0.0, timestamp_sec))
            if frame_count > 0 and target_frame >= frame_count:
                target_frame = max(0, frame_count // 2)

            cap.set(cv2.CAP_PROP_POS_FRAMES, target_frame)
            ret, frame = cap.read()

            # Fallback to very first frame if seeking fails on certain codecs
            if not ret or frame is None:
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                ret, frame = cap.read()

            if not ret or frame is None:
                raise RuntimeError("Failed to read any frame for thumbnail generation.")

            h, w = frame.shape[:2]
            if w > max_width and w > 0:
                scale = max_width / float(w)
                resized = cv2.resize(
                    frame,
                    (max_width, max(1, int(h * scale))),
                    interpolation=cv2.INTER_AREA,
                )
            else:
                resized = frame

            written = cv2.imwrite(
                output_image_path,
                resized,
                [cv2.IMWRITE_JPEG_QUALITY, 85],
            )
            if not written:
                raise RuntimeError(f"Failed to write thumbnail to {output_image_path}")

            return output_image_path
        finally:
            cap.release()

    def detect_signing_segments(
        self,
        video_path: str,
        sample_rate_fps: int = 5,
        pixel_diff_threshold: int = 20,
        min_motion_ratio: float = 0.015,
        min_segment_ms: int = 1000,
    ) -> List[DetectedSegment]:
        """Detect active signing intervals using resolution-independent motion analysis.

        Samples frames at `sample_rate_fps`, computes blurred grayscale frame differences,
        and merges consecutive active frames into timestamped (start_time_ms, end_time_ms) blocks.
        """
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video file not found: {video_path}")

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"OpenCV could not open video file: {video_path}")

        segments: List[DetectedSegment] = []
        try:
            fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
            if fps <= 0:
                fps = 30.0
            frame_interval = max(1, int(round(fps / max(1, sample_rate_fps))))

            prev_gray: Optional[np.ndarray] = None
            in_active_block = False
            block_start_ms = 0
            block_peak_motion = 0.0
            last_time_ms = 0
            frame_idx = 0

            while True:
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx % frame_interval == 0:
                    current_ms = int((frame_idx / fps) * 1000)
                    last_time_ms = current_ms

                    # Downscale to 320px width for fast, consistent motion computation
                    h, w = frame.shape[:2]
                    if w > 320:
                        small = cv2.resize(
                            frame,
                            (320, max(1, int(h * (320.0 / w)))),
                            interpolation=cv2.INTER_AREA,
                        )
                    else:
                        small = frame

                    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
                    gray = cv2.GaussianBlur(gray, (15, 15), 0)

                    if prev_gray is not None and prev_gray.shape == gray.shape:
                        diff = cv2.absdiff(prev_gray, gray)
                        _, thresh = cv2.threshold(
                            diff, pixel_diff_threshold, 255, cv2.THRESH_BINARY
                        )
                        total_pixels = float(thresh.size) or 1.0
                        motion_ratio = float(np.count_nonzero(thresh)) / total_pixels

                        if motion_ratio >= min_motion_ratio:
                            if not in_active_block:
                                in_active_block = True
                                block_start_ms = max(
                                    0, current_ms - int((frame_interval / fps) * 1000)
                                )
                                block_peak_motion = motion_ratio
                            else:
                                block_peak_motion = max(block_peak_motion, motion_ratio)
                        elif in_active_block:
                            if (current_ms - block_start_ms) >= min_segment_ms:
                                segments.append(
                                    DetectedSegment(
                                        start_time_ms=block_start_ms,
                                        end_time_ms=current_ms,
                                        motion_intensity=round(min(1.0, block_peak_motion), 4),
                                    )
                                )
                            in_active_block = False
                            block_peak_motion = 0.0

                    prev_gray = gray

                frame_idx += 1

            # Close trailing active segment at EOF
            final_ms = max(last_time_ms, int((frame_idx / fps) * 1000))
            if in_active_block and (final_ms - block_start_ms) >= min_segment_ms:
                segments.append(
                    DetectedSegment(
                        start_time_ms=block_start_ms,
                        end_time_ms=final_ms,
                        motion_intensity=round(min(1.0, block_peak_motion), 4),
                    )
                )

            return segments
        finally:
            cap.release()

    def analyze_video_file(
        self, video_path: str, thumbnail_output_path: str
    ) -> Tuple[VideoMetadata, Optional[str], List[DetectedSegment]]:
        """Run full OpenCV analysis pipeline on a local video file."""
        metadata = self.extract_metadata(video_path)

        thumb_path: Optional[str] = None
        try:
            thumb_ts = min(2.0, metadata.duration_seconds / 2.0) if metadata.duration_seconds > 0 else 0.0
            thumb_path = self.generate_thumbnail(
                video_path, thumbnail_output_path, timestamp_sec=thumb_ts
            )
        except Exception as exc:
            logger.warning("Thumbnail generation failed for %s: %s", video_path, exc)

        segments = self.detect_signing_segments(video_path)
        return metadata, thumb_path, segments


video_cv_service = VideoCVService()
