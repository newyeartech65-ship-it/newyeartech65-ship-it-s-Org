import React, { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import OnboardingGuide from './components/OnboardingGuide';
import ProfileGate from './components/ProfileGate';
import type { UserProfile } from './types';

const App: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('grinUserProfile');
      if (storedProfile) {
        setUserProfile(JSON.parse(storedProfile));
      }
      const hasSeenGuide = localStorage.getItem('hasSeenGrinGuide') === 'true';
      setShowGuide(!hasSeenGuide);
    } catch (error) {
      console.error("Failed to parse user profile from localStorage", error);
      // Clear potentially corrupt data
      localStorage.removeItem('grinUserProfile');
    }
    setIsInitialized(true);
  }, []);

  const handleProfileComplete = (profile: UserProfile) => {
    localStorage.setItem('grinUserProfile', JSON.stringify(profile));
    setUserProfile(profile);
  };

  const handleGuideComplete = () => {
    localStorage.setItem('hasSeenGrinGuide', 'true');
    setShowGuide(false);
  };
  
  if (!isInitialized) {
    return null; // Or a loading spinner
  }

  const showProfileGate = !userProfile;
  const showOnboarding = userProfile && showGuide;
  const showBlur = showProfileGate || showOnboarding;

  return (
    <div className="relative h-screen w-screen bg-transparent text-white font-sans overflow-hidden">
      {showProfileGate && <ProfileGate onComplete={handleProfileComplete} />}
      {showOnboarding && <OnboardingGuide onComplete={handleGuideComplete} />}
      
      <div className={`flex flex-col items-center h-full w-full p-4 md:p-6 transition-filter duration-300 ${showBlur ? 'blur-sm' : ''}`}>
        {/* Header with App Branding */}
        <header className="w-full max-w-4xl mb-4 flex-shrink-0">
          <div className="flex items-center">
            <img src="https://picsum.photos/seed/GRIN/40/40" alt="GRIN logo" className="w-10 h-10 rounded-full mr-3"/>
            <h1 className="text-2xl font-bold text-white">GRIN <span className="text-green-400">AI</span></h1>
          </div>
        </header>

        {/* Centered Chat Area */}
        <main className="w-full max-w-4xl flex-1 flex flex-col overflow-hidden">
          {userProfile ? (
            <ChatWindow userProfile={userProfile} />
          ) : (
            // Placeholder for when user profile is not yet available but gate is hidden.
            <div className="w-full h-full flex items-center justify-center bg-slate-900/70 backdrop-blur-md rounded-xl border border-slate-700/60">
              <p className="text-slate-400">Please complete your profile to begin.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
