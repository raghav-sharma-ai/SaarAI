import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { searchApi } from '../../api/search';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleInput } from '../../components/common/AccessibleInput';
import { AccessibleText } from '../../components/common/AccessibleText';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { useAccessibility } from '../../context/AccessibilityContext';
import { SearchResultData } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

interface SearchScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const { theme, contrastMode } = useAccessibility();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResultData | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      setIsSearching(true);
      const data = await searchApi.search(query.trim());
      setResults(data);
    } finally {
      setIsSearching(false);
    }
  };

  const cleanHeadline = (headline: string): string => {
    return headline.replace(/<\/?b>/g, '');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.searchBar}>
        <View style={styles.inputWrapper}>
          <AccessibleInput
            label="Search lectures, transcripts, and notes"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            placeholder="e.g. mitosis, exam date, prophase..."
          />
        </View>
        <AccessibleButton
          label="Search"
          variant="primary"
          onPress={handleSearch}
          style={styles.searchBtn}
        />
      </View>

      {isSearching ? (
        <LoadingIndicator message="Searching your materials..." />
      ) : results ? (
        <FlatList
          contentContainerStyle={styles.list}
          data={[
            ...results.transcripts.map((t) => ({ type: 'transcript' as const, data: t })),
            ...results.notes.map((n) => ({ type: 'note' as const, data: n })),
          ]}
          keyExtractor={(item, idx) => `${item.type}-${idx}`}
          renderItem={({ item }) => {
            const isTranscript = item.type === 'transcript';
            const title = isTranscript ? item.data.recording_title : item.data.recording_title;
            const headline = item.data.headline;

            return (
              <Pressable
                onPress={() =>
                  navigation.navigate('RecordingDetail', {
                    recordingId: item.data.recording_id,
                    title,
                  })
                }
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={`Match in ${title}: ${cleanHeadline(headline)}`}
                style={[
                  styles.resultCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
                  },
                ]}
              >
                <View style={styles.resultHeader}>
                  <AccessibleText size="sm" weight="bold" color={theme.accentPrimary}>
                    {isTranscript ? '💬 Transcript Match' : '📝 Note Summary Match'}
                  </AccessibleText>
                  <AccessibleText size="xs" color={theme.textMuted}>
                    {title}
                  </AccessibleText>
                </View>
                <AccessibleText size="md" color={theme.textPrimary} style={styles.snippet}>
                  "{cleanHeadline(headline)}"
                </AccessibleText>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AccessibleText size="lg" weight="bold" align="center">
                No matching results found for "{results.query}".
              </AccessibleText>
            </View>
          }
        />
      ) : (
        <View style={styles.empty}>
          <AccessibleText size="md" color={theme.textMuted} align="center">
            Type a keyword above to find references across your lecture transcripts and generated study notes.
          </AccessibleText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
  },
  searchBtn: {
    marginBottom: 16,
    minWidth: 88,
  },
  list: {
    padding: 16,
  },
  resultCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  snippet: {
    fontStyle: 'italic',
    lineHeight: 22,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    marginTop: 60,
  },
});
