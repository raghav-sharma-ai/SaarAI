export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  RecordingsTab: undefined;
  SearchTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  RecordingsList: undefined;
  UploadVideo: undefined;
  RecordingDetail: { recordingId: string; title: string };
  EditTranscript: { recordingId: string; title: string };
  NotesView: { recordingId: string; title: string };
  Flashcards: { recordingId: string; noteId: string; title: string };
};
