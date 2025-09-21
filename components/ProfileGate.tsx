import React, { useState, FormEvent } from 'react';
import { GrinIcon, UserIcon, CalendarIcon, BriefcaseIcon } from './IconComponents';
import type { UserProfile } from '../types';

interface ProfileGateProps {
  onComplete: (profile: UserProfile) => void;
}

const ProfileGate: React.FC<ProfileGateProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [isInvestor, setIsInvestor] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !age || !dob || isInvestor === null) {
      setError('Please fill out all fields.');
      return;
    }
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 18) {
      setError('You must be at least 18 years old.');
      return;
    }
    setError('');
    onComplete({
      name: name.trim(),
      age: ageNum,
      dob,
      isInvestor,
    });
  };

  const isFormValid = name.trim() && age && dob && isInvestor !== null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-md p-8 transform transition-all animate-in fade-in-0 zoom-in-95">
        <div className="text-center mb-6">
          <GrinIcon className="w-16 h-16 text-green-400 mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-white">Welcome to GRIN</h1>
          <p className="text-slate-400">Let's get to know you a little better.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
              aria-label="Your Name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
                <input
                type="number"
                placeholder="Age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                required
                min="18"
                aria-label="Age"
                />
            </div>
            <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                max={today}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
                required
                aria-label="Date of Birth"
                />
            </div>
          </div>
          
          <div>
            <p className="text-sm font-medium text-slate-300 mb-2 flex items-center"><BriefcaseIcon className="w-5 h-5 mr-2 text-slate-400"/> Are you an investor?</p>
            <div className="flex gap-4">
              <label className="flex-1">
                <input
                  type="radio"
                  name="isInvestor"
                  checked={isInvestor === true}
                  onChange={() => setIsInvestor(true)}
                  className="sr-only peer"
                />
                <div className="w-full text-center p-2 rounded-lg border-2 border-slate-600 peer-checked:border-green-500 peer-checked:bg-green-500/10 cursor-pointer">Yes, I am</div>
              </label>
              <label className="flex-1">
                <input
                  type="radio"
                  name="isInvestor"
                  checked={isInvestor === false}
                  onChange={() => setIsInvestor(false)}
                  className="sr-only peer"
                />
                <div className="w-full text-center p-2 rounded-lg border-2 border-slate-600 peer-checked:border-green-500 peer-checked:bg-green-500/10 cursor-pointer">No, not yet</div>
              </label>
            </div>
          </div>
          
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={!isFormValid}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors mt-2"
          >
            Let's Go!
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileGate;
