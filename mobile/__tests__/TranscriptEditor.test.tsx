import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TranscriptEditorModal } from '../src/components/transcript/TranscriptEditorModal';
import { AccessibilityProvider } from '../src/context/AccessibilityContext';

describe('TranscriptEditorModal Component', () => {
  it('validates that end time must be greater than start time', () => {
    const handleSave = jest.fn();
    const handleClose = jest.fn();

    const { getByText, getByLabelText } = render(
      <AccessibilityProvider>
        <TranscriptEditorModal
          visible={true}
          onSave={handleSave}
          onClose={handleClose}
        />
      </AccessibilityProvider>
    );

    const startInput = getByLabelText('Start (seconds)');
    const endInput = getByLabelText('End (seconds)');
    const textInput = getByLabelText('Spoken / Signed Text');
    const saveButton = getByText('Save Segment');

    // Set invalid timestamps: start=10, end=5
    fireEvent.changeText(startInput, '10');
    fireEvent.changeText(endInput, '5');
    fireEvent.changeText(textInput, 'Some lecture notes');

    fireEvent.press(saveButton);

    expect(handleSave).not.toHaveBeenCalled();
    expect(
      getByText(/End time must be strictly greater than start time/i)
    ).toBeTruthy();
  });
});
