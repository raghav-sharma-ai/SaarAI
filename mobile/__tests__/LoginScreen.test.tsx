import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { LoginScreen } from '../src/screens/auth/LoginScreen';
import { AccessibilityProvider } from '../src/context/AccessibilityContext';
import { AuthProvider } from '../src/context/AuthContext';

// Mock navigation
const mockNavigation: any = {
  navigate: jest.fn(),
  replace: jest.fn(),
};

describe('LoginScreen Component', () => {
  it('renders login form with accessible elements', () => {
    const { getByLabelText, getByText } = render(
      <AccessibilityProvider>
        <AuthProvider>
          <LoginScreen navigation={mockNavigation} />
        </AuthProvider>
      </AccessibilityProvider>
    );

    expect(getByText('SignNotes AI')).toBeTruthy();
    expect(getByLabelText('Email Address')).toBeTruthy();
    expect(getByLabelText('Password')).toBeTruthy();
    expect(getByText('Log In')).toBeTruthy();
  });

  it('displays validation error if email or password is missing', () => {
    const { getByText } = render(
      <AccessibilityProvider>
        <AuthProvider>
          <LoginScreen navigation={mockNavigation} />
        </AuthProvider>
      </AccessibilityProvider>
    );

    const loginButton = getByText('Log In');
    fireEvent.press(loginButton);

    expect(
      getByText(/Please enter both your email address and password/i)
    ).toBeTruthy();
  });
});
