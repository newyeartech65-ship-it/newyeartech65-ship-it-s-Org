import React, { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import ProfileGate from './components/ProfileGate';
import OnboardingGuide from './components/OnboardingGuide';
import type { UserProfile } from './types';

type AppState = 'loading' | 'profile' | 'onboarding' | 'chat';

const App: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [appState, setAppState] = useState<AppState>('loading');

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('userProfile');
      if (storedProfile) {
        setUserProfile(JSON.parse(storedProfile));
        setAppState('chat');
      } else {
        setAppState('profile');
      }
    } catch (error) {
      console.error("Failed to parse user profile from localStorage", error);
      setAppState('profile');
    }
  }, []);

  const handleProfileComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    // Do not store profile in local storage until onboarding is complete
    setAppState('onboarding');
  };

  const handleOnboardingComplete = () => {
    if (userProfile) {
      localStorage.setItem('userProfile', JSON.stringify(userProfile));
      setAppState('chat');
    } else {
      // Should not happen, but as a fallback, go back to profile creation
      setAppState('profile');
    }
  };

  const renderContent = () => {
    switch (appState) {
      case 'profile':
        return <ProfileGate onComplete={handleProfileComplete} />;
      case 'onboarding':
        return <OnboardingGuide onComplete={handleOnboardingComplete} />;
      case 'chat':
        if (userProfile) {
          return (
             <div className="w-full h-full max-w-3xl mx-auto">
               <ChatWindow userProfile={userProfile} />
             </div>
          );
        }
        return null; // or a fallback
      case 'loading':
      default:
        return null; // Or a loading spinner
    }
  };

  return (
    <div className="h-screen w-screen bg-transparent text-white font-sans flex items-center justify-center p-4">
      {renderContent()}
    </div>
  );
};

export default App;