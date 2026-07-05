/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import CreatorDashboard from './components/CreatorDashboard';
import FakeVideoPlayer from './components/FakeVideoPlayer';

export default function App() {
  const [activeLinkId, setActiveLinkId] = useState<string | null>(null);

  // Parse URL search parameters on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('v');
    if (v) {
      setActiveLinkId(v);
    }

    // Handle back/forward buttons
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      setActiveLinkId(currentParams.get('v'));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update view state and update URL search query
  const handleLinkSelected = (id: string) => {
    setActiveLinkId(id);
    const newUrl = id ? `${window.location.origin}/?v=${id}` : window.location.origin;
    window.history.pushState({ v: id }, '', newUrl);
  };

  const handleGoHome = () => {
    setActiveLinkId(null);
    window.history.pushState({}, '', window.location.origin);
  };

  // Render the appropriate view
  return (
    <div className="min-h-screen bg-slate-950 font-sans transition-all duration-300">
      {activeLinkId ? (
        <div className="relative min-h-screen">
          <FakeVideoPlayer linkId={activeLinkId} />
          
          {/* Subtle floating Admin / Exit button if they are testing/previewing */}
          <button
            onClick={handleGoHome}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 bg-slate-900/90 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-white text-xs font-bold font-mono rounded-full shadow-2xl backdrop-blur-md transition cursor-pointer"
          >
            &larr; Exit Preview / Back to Dashboard
          </button>
        </div>
      ) : (
        <CreatorDashboard onLinkSelected={handleLinkSelected} />
      )}
    </div>
  );
}

