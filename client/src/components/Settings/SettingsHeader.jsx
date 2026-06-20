import React from 'react';

/**
 * Header banner for the Settings page.
 */
const SettingsHeader = () => (
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
    <div>
      <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight">
        Settings &amp; Control Panel
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Configure your workspace, sound controls, profile descriptors, and layout styles.
      </p>
    </div>
  </div>
);

export default SettingsHeader;
