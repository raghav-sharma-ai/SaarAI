import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { recordingsApi } from '../api/recordings';
import { Recording } from '../types/models';

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB

export function useVideoUpload() {
  const [selectedVideo, setSelectedVideo] = useState<{
    uri: string;
    fileSize: number;
    mimeType: string;
    duration?: number;
  } | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const pickVideo = async () => {
    setError(null);
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      setError('Permission to access camera roll is required to upload recordings.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return;
    }

    const asset = result.assets[0];
    const fileInfo = await FileSystem.getInfoAsync(asset.uri);
    const size = fileInfo.exists ? fileInfo.size : asset.fileSize || 0;

    if (size > MAX_FILE_SIZE) {
      setError('Selected video exceeds the 500 MB maximum size limit.');
      return;
    }

    setSelectedVideo({
      uri: asset.uri,
      fileSize: size,
      mimeType: asset.mimeType || 'video/mp4',
      duration: asset.duration ? asset.duration / 1000 : undefined,
    });
  };

  const upload = async (title: string): Promise<Recording> => {
    if (!selectedVideo) {
      throw new Error('No video selected.');
    }

    try {
      setIsUploading(true);
      setUploadProgress(0.1);
      setError(null);

      // 1. Request presigned upload ticket
      const intent = await recordingsApi.requestUploadIntent(
        title.trim() || 'Untitled Lecture',
        selectedVideo.fileSize,
        selectedVideo.mimeType
      );

      setUploadProgress(0.3);

      // 2. Stream direct PUT to S3
      const uploadResult = await FileSystem.uploadAsync(
        intent.presigned_upload_url,
        selectedVideo.uri,
        {
          httpMethod: 'PUT',
          uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
          headers: {
            'Content-Type': selectedVideo.mimeType,
          },
        }
      );

      if (uploadResult.status < 200 || uploadResult.status >= 300) {
        throw new Error(`Cloud storage upload failed with status ${uploadResult.status}`);
      }

      setUploadProgress(0.8);

      // 3. Confirm upload in database
      const recording = await recordingsApi.confirmUpload(
        intent.upload_ticket_id,
        title.trim() || 'Untitled Lecture'
      );

      setUploadProgress(1.0);
      setSelectedVideo(null);
      return recording;
    } catch (e: any) {
      setError(e.message || 'Video upload failed. No corrupted record was created.');
      throw e;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    selectedVideo,
    isUploading,
    uploadProgress,
    error,
    pickVideo,
    upload,
    clearSelected: () => setSelectedVideo(null),
  };
}
