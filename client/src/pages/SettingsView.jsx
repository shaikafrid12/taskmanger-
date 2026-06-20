import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import InputWithIcon from '../components/ui/InputWithIcon';
import SettingsHeader from '../components/Settings/SettingsHeader';
import SettingsLayout from '../components/Settings/SettingsLayout';

const SettingsView = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [success, setSuccess] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifsEnabled, setNotifsEnabled] = useState(true);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setSuccess('Workspace and profile settings saved successfully!');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      <SettingsHeader />
      <SettingsLayout
        name={name}
        setName={setName}
        email={email}
        success={success}
        setSuccess={setSuccess}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        notifsEnabled={notifsEnabled}
        setNotifsEnabled={setNotifsEnabled}
        handleSaveProfile={handleSaveProfile}
      />
    </div>
  );
};

export default SettingsView;
