# Machine Learning & Computer Vision (SignNotes AI)

## Architecture Boundary Notice

**Version 0.1 Scope Enforcement:**
In accordance with the Version 0.1 architectural guidelines, **NO ML, MediaPipe, OpenCV, live camera translation, or automated sign-language recognition code is active or integrated into the application pipeline**.

Version 0.1 exclusively generates study notes from **manually entered or verified English transcripts**.

## Future Roadmap (Post-v0.1)

This directory is reserved for offline research, model training, and feature extraction:
- `datasets/`: Pointers to public ASL/BSL sign language corpora (WLASL, PHOENIX-Weather, How2Sign).
- `models/`: Landmark detection models, spatial-temporal graph convolutional networks (ST-GCN), and Transformer-based continuous sign language translation models.
- `pipelines/`: Offline training and validation scripts decoupled from the user-facing backend application.
