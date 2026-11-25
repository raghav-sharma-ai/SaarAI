import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibleButton } from '../common/AccessibleButton';
import { AccessibleText } from '../common/AccessibleText';
import { formatTimeMs } from './TimestampBadge';

interface VideoPlayerProps {
  videoUri: string;
  onTimeUpdate?: (currentMs: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUri, onTimeUpdate }) => {
  const { theme } = useAccessibility();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(0);

  const player = useVideoPlayer(videoUri, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.5; // Update every 500ms
  });

  const togglePlayback = () => {
    if (player.playing) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
    }
  };

  const seekRelative = (seconds: number) => {
    player.seekBy(seconds);
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000', borderColor: theme.border }]}>
      <VideoView
        style={styles.video}
        player={player}
        allowsFullscreen
        allowsPictureInPicture
        contentFit="contain"
      />

      <View style={[styles.controls, { backgroundColor: theme.surface }]}>
        <AccessibleButton
          label="-5s"
          variant="outline"
          onPress={() => seekRelative(-5)}
          style={styles.controlButton}
        />

        <AccessibleButton
          label={isPlaying ? 'Pause' : 'Play'}
          variant="primary"
          onPress={togglePlayback}
          style={styles.playButton}
        />

        <AccessibleButton
          label="+5s"
          variant="outline"
          onPress={() => seekRelative(5)}
          style={styles.controlButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 16,
  },
  video: {
    width: '100%',
    height: 240,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  playButton: {
    minWidth: 100,
  },
  controlButton: {
    minWidth: 64,
  },
});
