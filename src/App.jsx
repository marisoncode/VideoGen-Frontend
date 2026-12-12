import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import StudioInputSection from './components/StudioInputSection';
import ApprovalBoard from './components/ApprovalBoard';
import ProductionMonitor from './components/ProductionMonitor';
import CreatedVideosView from './components/CreatedVideosView';
import ReplicateApiKeyModal from './components/ReplicateApiKeyModal';
import CloudflareApiKeyModal from './components/CloudflareApiKeyModal';
import GroqApiKeyModal from './components/GroqApiKeyModal';
import AuthScreen from './components/AuthScreen';
import { apiUrl, getAuthToken, getStoredUser, setStoredUser, clearAuthSession } from './api';

export default function App() {
  const [config, setConfig] = useState({
    title: '',
    voice: 'Reference Voice Clone (100% Match)',
    background_music: 'inspiring_educational',
    design_style: (typeof window !== 'undefined' && localStorage.getItem('selected_design_style')) || 'pixar_3d',
    target_duration: 120,
    language: 'en',
    narration_mode: 'presenter_plus_visuals',
    selected_avatar: null,
    subtitle_font: 'Arial',
    subtitle_style: 'clean_white',
    scenes: []
  });

  const [voices, setVoices] = useState([
    { id: 'Reference Voice Clone (100% Match)', name: 'Reference Voice Clone', locale: 'Natural Voice Clone' },
    { id: 'en-IN-NeerjaNeural', name: 'Neerja', locale: 'Indian English Clear' },
    { id: 'en-US-JennyNeural', name: 'Jenny', locale: 'US English Warm' },
    { id: 'en-US-GuyNeural', name: 'Guy', locale: 'US English Clear' }
  ]);
  const [selectedVoice, setSelectedVoice] = useState('Reference Voice Clone (100% Match)');

  const [musicTracks, setMusicTracks] = useState([
    { id: 'inspiring_educational', name: 'Inspiring Acoustic', description: 'Uplifting warm acoustic background' },
    { id: 'gentle_lofi', name: 'Gentle Lofi Atmosphere', description: 'Smooth, relaxed ambient warmth' },
    { id: 'playful_curiosity', name: 'Playful Curiosity', description: 'Bright, cheerful learning atmosphere' },
    { id: 'none', name: 'No Soundtrack', description: 'Pure spoken voice only' }
  ]);
  const [selectedMusic, setSelectedMusic] = useState('inspiring_educational');

  const [designStyles, setDesignStyles] = useState([
    { id: 'cinematic_realistic', name: 'Realistic Educational Cinema' },
    { id: 'pixar_3d', name: '3D Pixar Animation' },
    { id: 'storybook_watercolor', name: 'Vintage Watercolor' },
    { id: 'anime_ghibli', name: 'Studio Ghibli Anime' },
    { id: 'claymation', name: 'Claymation Stop-Motion' },
    { id: 'cyberpunk_scifi', name: 'Futuristic Sci-Fi' }
  ]);
  const [selectedDesignStyle, setSelectedDesignStyle] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('selected_design_style')) || 'pixar_3d');

  const [replicateConfigured, setReplicateConfigured] = useState(false);
  const [cloudflareConfigured, setCloudflareConfigured] = useState(false);
  const [groqConfigured, setGroqConfigured] = useState(false);
  const [isReplicateModalOpen, setIsReplicateModalOpen] = useState(false);
  const [isCloudflareModalOpen, setIsCloudflareModalOpen] = useState(false);
  const [isGroqModalOpen, setIsGroqModalOpen] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [activePage, setActivePage] = useState('studio');
  const [currentUser, setCurrentUser] = useState(() => (getAuthToken() ? getStoredUser() : null));

  const approvalBoardRef = useRef(null);
  const productionMonitorRef = useRef(null);

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setConfig((prev) => ({ ...prev, title: '', scenes: [] }));
    setJobId(null);
  };

  useEffect(() => {
    const onUnauthorized = () => handleLogout();
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    if (!currentUser || !getAuthToken()) return;

    // Verify session & refresh user profile
    fetch(apiUrl('/api/v1/auth/me'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setStoredUser(data.user);
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});

    // 1. Fetch current saved config (per-user)
    fetch(apiUrl('/api/v1/custom/config'))
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data.scenes) && data.scenes.length > 0) {
          const validScenes = data.scenes.filter(s => s && s.narration && !String(s.image_provider).includes('placeholder') && !String(s.image_path).includes('ai_scene_1_1795423323097'));
          if (validScenes.length > 0) {
            setConfig({ ...data, scenes: validScenes });
            if (data.voice) setSelectedVoice(data.voice);
            if (data.background_music) setSelectedMusic(data.background_music);
            const savedStyle = typeof window !== 'undefined' ? localStorage.getItem('selected_design_style') : null;
            if (savedStyle) {
              setSelectedDesignStyle(savedStyle);
            } else if (data.design_style) {
              setSelectedDesignStyle(data.design_style);
            }
          }
        }
      })
      .catch(err => console.error('Error loading config:', err));

    // 2. Fetch voices
    fetch(apiUrl('/api/v1/voices'))
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setVoices(data);
      })
      .catch(err => console.error('Error loading voices:', err));

    // 3. Fetch music tracks
    fetch(apiUrl('/api/v1/studio/music-tracks'))
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setMusicTracks(data);
      })
      .catch(err => console.error('Error loading music tracks:', err));

    // 4. Fetch design styles
    fetch(apiUrl('/api/v1/studio/design-styles'))
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setDesignStyles(data);
      })
      .catch(err => console.error('Error loading design styles:', err));

    // 5. Fetch Replicate status
    fetch(apiUrl('/api/v1/replicate/status'))
      .then(res => res.json())
      .then(data => setReplicateConfigured(data.configured))
      .catch(err => console.error('Error loading Replicate status:', err));

    // 6. Fetch Cloudflare Workers AI status
    fetch(apiUrl('/api/v1/cloudflare/status'))
      .then(res => res.json())
      .then(data => setCloudflareConfigured(data.configured))
      .catch(err => console.error('Error loading Cloudflare status:', err));

    // 7. Fetch Groq AI status
    fetch(apiUrl('/api/v1/groq/status'))
      .then(res => res.json())
      .then(data => setGroqConfigured(data.configured))
      .catch(err => console.error('Error loading Groq status:', err));
  }, [currentUser?.id]);

  const handleVoiceSelect = (voiceId) => {
    setSelectedVoice(voiceId);
    setConfig(prev => ({ ...prev, voice: voiceId }));
  };

  const handleMusicSelect = (musicId) => {
    setSelectedMusic(musicId);
    setConfig(prev => ({ ...prev, background_music: musicId }));
  };

  const handleDesignStyleSelect = (styleId) => {
    setSelectedDesignStyle(styleId);
    try {
      localStorage.setItem('selected_design_style', styleId);
    } catch (e) {
      console.warn('Could not save design style to localStorage', e);
    }
    setConfig(prev => ({ ...prev, design_style: styleId }));
  };

  const handleStoryboardGenerated = (generatedData) => {
    if (!generatedData) return;
    const nextVoice = generatedData.voice || selectedVoice;
    setSelectedVoice(nextVoice);
    setConfig(prev => ({
      project_id: generatedData.project_id || prev.project_id,
      title: generatedData.title || 'Untitled Project',
      voice: nextVoice,
      background_music: generatedData.background_music || selectedMusic,
      design_style: generatedData.design_style || selectedDesignStyle,
      target_duration: generatedData.target_duration || 60,
      estimated_total_duration: generatedData.estimated_total_duration || 60,
      language: generatedData.language || prev.language || 'en',
      narration_mode: generatedData.narration_mode || prev.narration_mode || 'presenter_plus_visuals',
      selected_avatar: generatedData.selected_avatar !== undefined ? generatedData.selected_avatar : prev.selected_avatar,
      subtitle_font: prev.subtitle_font || generatedData.subtitle_font || 'Arial',
      subtitle_style: prev.subtitle_style || generatedData.subtitle_style || 'clean_white',
      scenes: generatedData.scenes || []
    }));

    // Smooth scroll down to Approval Board
    setTimeout(() => {
      if (approvalBoardRef.current) {
        approvalBoardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 200);
  };

  const handleApproveAndRender = async () => {
    if (!config.scenes || config.scenes.length === 0) {
      alert('Please generate storyboard scenes before starting production.');
      return;
    }

    const pendingScenes = config.scenes.filter(s => !s.preview_url);
    if (pendingScenes.length > 0) {
      alert(`Please render keyframes for all scenes before producing 1080p video (${pendingScenes.length} scenes still pending). Click "Render All Keyframes" in Step 02.`);
      return;
    }

    setIsRendering(true);
    setJobId(null);

    try {
      const res = await fetch(apiUrl('/api/v1/custom/render'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Failed to start rendering job (${res.status})`);
      }

      const data = await res.json();
      setJobId(data.job_id);

      // Scroll to video monitor
      setTimeout(() => {
        if (productionMonitorRef.current) {
          productionMonitorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 200);
    } catch (err) {
      console.error('Error starting video production:', err);
      alert(`Could not start video generation: ${err.message}`);
      setIsRendering(false);
    }
  };

  if (!currentUser) {
    return <AuthScreen onAuthenticated={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col font-sans antialiased">
      <Header
        replicateConfigured={replicateConfigured}
        cloudflareConfigured={cloudflareConfigured}
        groqConfigured={groqConfigured}
        activePage={activePage}
        onChangePage={setActivePage}
        onOpenGroqModal={() => setIsGroqModalOpen(true)}
        onOpenReplicateModal={() => setIsReplicateModalOpen(true)}
        onOpenCloudflareModal={() => setIsCloudflareModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {activePage === 'videos' ? (
          <CreatedVideosView onBackToStudio={() => setActivePage('studio')} />
        ) : (
          <>
            {/* Step 1: Input Studio */}
            <StudioInputSection
              onStoryboardGenerated={handleStoryboardGenerated}
              voices={voices}
              selectedVoice={selectedVoice}
              onSelectVoice={handleVoiceSelect}
              initialAvatarId={config.selected_avatar?.id}
              musicTracks={musicTracks}
              selectedMusic={selectedMusic}
              onSelectMusic={handleMusicSelect}
              designStyles={designStyles}
              selectedDesignStyle={selectedDesignStyle}
              onSelectDesignStyle={handleDesignStyleSelect}
            />

            {/* Step 2: Interactive Storyboard Review (Full Width for Maximum Script Readability) */}
            <section ref={approvalBoardRef} className="w-full">
              <ApprovalBoard
                config={config}
                onChangeConfig={setConfig}
                onApproveAndRender={handleApproveAndRender}
                isRendering={isRendering}
                musicTracks={musicTracks}
                voices={voices}
              />
            </section>

            {/* Step 3: Master 1080p Video Output & Player (Bottom Full Width with Theater Sizing) */}
            <section ref={productionMonitorRef} className="w-full">
              <ProductionMonitor
                config={config}
                externalJobId={jobId}
                onRenderingFinished={() => setIsRendering(false)}
              />
            </section>
          </>
        )}
      </main>

      <GroqApiKeyModal
        isOpen={isGroqModalOpen}
        onClose={() => setIsGroqModalOpen(false)}
        onConfigSaved={() => setGroqConfigured(true)}
      />

      <CloudflareApiKeyModal
        isOpen={isCloudflareModalOpen}
        onClose={() => setIsCloudflareModalOpen(false)}
        onConfigSaved={() => setCloudflareConfigured(true)}
      />

      <ReplicateApiKeyModal
        isOpen={isReplicateModalOpen}
        onClose={() => setIsReplicateModalOpen(false)}
        onConfigSaved={() => setReplicateConfigured(true)}
      />

      <footer className="border-t border-slate-300 bg-white px-4 sm:px-6 py-4 text-center text-xs font-medium text-slate-600 mt-6 sm:mt-8">
        VideoStudio Motion • 1080p Autonomous Multi-Scene Production
      </footer>
    </div>
  );
}
