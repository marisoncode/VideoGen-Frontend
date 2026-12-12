import React, { useState, useRef, useEffect } from 'react';
import { apiUrl } from '../api';
import {
  FileText,
  Clapperboard,
  Upload,
  FileUp,
  Music,
  Mic,
  Square,
  Palette,
  AlertCircle,
  Loader2,
  Sliders,
  Globe,
  Clock,
  Timer,
  User,
  UserCheck,
  Check,
  X,
  Compass,
  Info
} from 'lucide-react';

const MALE_VOICE_IDS = new Set([
  'en-us-guyneural',
  'en-in-prabhatneural',
  'en-gb-ryanneural',
  'en-us-christopherneural',
  'ta-in-valluvarneural'
]);

const FEMALE_VOICE_IDS = new Set([
  'en-in-neerjaneural',
  'en-us-jennyneural',
  'en-us-avaneural',
  'en-us-ananeural',
  'ta-in-pallavineural'
]);

function getVoiceForAvatarGender(gender, lang) {
  const isTa = lang === 'ta' || lang === 'bilingual';
  if (gender === 'male') {
    return isTa ? 'ta-IN-ValluvarNeural' : 'en-IN-PrabhatNeural';
  }
  return isTa ? 'ta-IN-PallaviNeural' : 'en-IN-NeerjaNeural';
}

export default function StudioInputSection({
  onStoryboardGenerated,
  voices = [],
  selectedVoice,
  onSelectVoice,
  initialAvatarId,
  selectedMusic,
  onSelectMusic,
  musicTracks = [],
  designStyles = [],
  selectedDesignStyle,
  onSelectDesignStyle
}) {
  const [activeTab, setActiveTab] = useState('prompt'); // 'prompt' | 'script' | 'file' | 'google'
  const [topicPrompt, setTopicPrompt] = useState('');
  const [scriptText, setScriptText] = useState('');
  const [googleUrl, setGoogleUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [chapterTopic, setChapterTopic] = useState('');
  const [targetAudience, setTargetAudience] = useState('Middle School (Grade 6-8)');
  const [videoLanguage, setVideoLanguage] = useState('en'); // 'en' | 'ta'
  const [narrationMode, setNarrationMode] = useState('presenter_plus_visuals'); // 'story_voiceover' | 'presenter_plus_visuals'
  const [presetAvatars, setPresetAvatars] = useState([]);
  const [selectedAvatarId, setSelectedAvatarId] = useState(initialAvatarId || 'maya');
  const [customAvatar, setCustomAvatar] = useState(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarModalSize, setAvatarModalSize] = useState('md'); // 'sm' | 'md' | 'lg'
  const userPickedVoiceRef = useRef(false);

  const selectedAvatar =
    selectedAvatarId === 'custom' && customAvatar
      ? customAvatar
      : presetAvatars.find((a) => a.id === selectedAvatarId) || presetAvatars[0] || null;

  const handleUploadCustomAvatar = async (file) => {
    if (!file) return;
    setIsUploadingAvatar(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(apiUrl('/api/v1/custom/upload-image'), {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Failed to upload custom avatar image');
      const data = await res.json();
      const cleanName = (file.name || 'Custom Presenter').replace(/\.[^/.]+$/, '');
      setCustomAvatar({
        id: 'custom',
        name: cleanName || 'Custom Presenter',
        role: 'Custom Uploaded Presenter',
        gender: 'custom',
        preview_url: data.preview_url,
        local_path: data.local_path,
      });
      setSelectedAvatarId('custom');
      setShowAvatarModal(false);
    } catch (err) {
      console.error('Custom avatar upload error:', err);
      setErrorMsg(`Avatar upload failed: ${err.message}`);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  useEffect(() => {
    fetch(apiUrl('/api/v1/studio/avatars'))
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPresetAvatars(data);
          setSelectedAvatarId((prev) =>
            data.some((a) => a.id === prev) ? prev : data[0].id
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialAvatarId) {
      setSelectedAvatarId(initialAvatarId);
    }
  }, [initialAvatarId]);

  useEffect(() => {
    if (narrationMode !== 'presenter_plus_visuals' || !selectedAvatar || userPickedVoiceRef.current || !onSelectVoice) {
      return;
    }
    const vLower = String(selectedVoice || '').toLowerCase();
    if (vLower.startsWith('custom_voice:')) return;

    const gender = selectedAvatar.gender;
    if (gender === 'female' && MALE_VOICE_IDS.has(vLower)) {
      onSelectVoice(getVoiceForAvatarGender('female', videoLanguage));
    } else if (gender === 'male' && (FEMALE_VOICE_IDS.has(vLower) || selectedVoice === 'Reference Voice Clone (100% Match)')) {
      onSelectVoice(getVoiceForAvatarGender('male', videoLanguage));
    }
  }, [narrationMode, selectedAvatar?.id, selectedAvatar?.gender, selectedVoice, videoLanguage]);

  const handleSelectAvatar = (av) => {
    setSelectedAvatarId(av.id);
    setShowAvatarModal(false);
    userPickedVoiceRef.current = false;

    const isCustomUploadedVoice = selectedVoice && selectedVoice.startsWith('custom_voice:');
    if (!isCustomUploadedVoice && onSelectVoice && (av.gender === 'male' || av.gender === 'female')) {
      onSelectVoice(getVoiceForAvatarGender(av.gender, videoLanguage));
    }
  };

  const handleLanguageChange = (lang) => {
    setVideoLanguage(lang);
    const isCustomClone =
      selectedVoice &&
      (selectedVoice.startsWith('custom_voice:') || selectedVoice === 'Reference Voice Clone (100% Match)');
    const isMaleAvatar = narrationMode === 'presenter_plus_visuals' && selectedAvatar?.gender === 'male';
    if (!isCustomClone && onSelectVoice) {
      if ((lang === 'ta' || lang === 'bilingual') && !String(selectedVoice || '').startsWith('ta-')) {
        onSelectVoice(isMaleAvatar ? 'ta-IN-ValluvarNeural' : 'ta-IN-PallaviNeural');
      } else if (lang === 'en' && String(selectedVoice || '').startsWith('ta-')) {
        onSelectVoice(isMaleAvatar ? 'en-IN-PrabhatNeural' : 'en-IN-NeerjaNeural');
      }
    }
  };

  // Target Video Duration: 2 to 5 minutes default
  const [targetDuration, setTargetDuration] = useState(120);
  const [customDurationInput, setCustomDurationInput] = useState('120');
  const [isCustomDuration, setIsCustomDuration] = useState(false);

  // Character & Environment
  const [customCharacter, setCustomCharacter] = useState('');
  const [customEnvironment, setCustomEnvironment] = useState('');
  const [showAdvancedDesign, setShowAdvancedDesign] = useState(false);

  // Reference Audio
  const [referenceAudioFile, setReferenceAudioFile] = useState(null);
  const [referenceAudioUrl, setReferenceAudioUrl] = useState(null);
  const [referenceAudioName, setReferenceAudioName] = useState(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  // Status
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentNotice, setCurrentNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  // Speech-to-Text (Groq Whisper)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState('prompt');
  const [uploadedSpeechFile, setUploadedSpeechFile] = useState(null);
  const [audioTranscript, setAudioTranscript] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const transcribeAudioBlob = async (blob, filename, target) => {
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', blob, filename);
      if (videoLanguage === 'ta') {
        formData.append('language', 'ta');
      } else if (videoLanguage === 'en') {
        formData.append('language', 'en');
      }
      const res = await fetch(apiUrl('/api/v1/studio/speech-to-text'), {
        method: 'POST',
        body: formData,
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { detail: rawText };
      }
      if (!res.ok) {
        throw new Error(data.detail || `Speech-to-text failed (${res.status})`);
      }
      const spoken = (data.text || '').trim();
      if (!spoken) {
        throw new Error('No speech detected in the audio.');
      }
      if (target === 'script') {
        setScriptText((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
      } else if (target === 'audio') {
        setAudioTranscript(spoken);
      } else {
        setTopicPrompt((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
      }
    } catch (err) {
      setErrorMsg(err.message || 'Speech-to-text failed.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleToggleRecording = async (target) => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser. You can use the Upload Audio tab instead.');
      return;
    }
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      setRecordingTarget(target);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const baseMime = (recorder.mimeType || 'audio/webm').split(';')[0].trim();
        const ext = baseMime.includes('mp4') ? 'mp4' : baseMime.includes('ogg') ? 'ogg' : 'webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: baseMime });
        if (audioBlob.size > 0) {
          await transcribeAudioBlob(audioBlob, `voice_input.${ext}`, target);
        } else {
          setErrorMsg('No audio was captured by the microphone. Please speak for at least 1 second and try again.');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
    } catch (err) {
      setErrorMsg(`Microphone access error: ${err.message}`);
    }
  };

  const handleAudioFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedSpeechFile(file);
    setRecordingTarget('audio');
    await transcribeAudioBlob(file, file.name, 'audio');
  };

  const renderChatGptMicButton = (target, positionClass) => {
    const activeRec = isRecording && recordingTarget === target;
    const busyHere = isTranscribing && recordingTarget === target;
    return (
      <button
        type="button"
        onClick={() => handleToggleRecording(target)}
        disabled={isTranscribing || (isRecording && recordingTarget !== target)}
        className={`${positionClass} w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer disabled:opacity-50 shadow-xs ${
          activeRec
            ? 'bg-red-600 text-white animate-pulse hover:bg-red-700'
            : 'bg-slate-900 hover:bg-slate-700 text-white'
        }`}
        title={activeRec ? 'Stop recording' : 'Dictate with microphone (Groq Whisper)'}
        aria-label={activeRec ? 'Stop recording' : 'Dictate with microphone'}
      >
        {busyHere ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : activeRec ? (
          <Square className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>
    );
  };

  const samplePrompts = [
    { label: 'Space Physics', prompt: 'How gravity and orbital mechanics keep satellites and planets in orbit' },
    { label: 'Plant Biology', prompt: 'How green plant leaves convert sunlight and water into energy through photosynthesis' },
    { label: 'History of AI', prompt: 'The evolution of artificial intelligence from Turing machines to neural networks' },
    { label: 'Economics', prompt: 'How central banks use interest rates to balance inflation and economic growth' }
  ];

  const handleDocFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
      setErrorMsg(null);
    }
  };

  const handleReferenceAudioUpload = async (e) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    setIsUploadingAudio(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(apiUrl('/api/v1/studio/upload-reference-audio'), {
        method: 'POST',
        body: formData
      });

      if (!res.ok) throw new Error('Failed to upload audio reference');

      const data = await res.json();
      setReferenceAudioFile(file);
      setReferenceAudioUrl(apiUrl(data.preview_url));
      setReferenceAudioName(file.name);
      onSelectVoice(data.voice_id);
      userPickedVoiceRef.current = true;
    } catch (err) {
      console.error('Audio upload error:', err);
      setErrorMsg(`Audio upload failed: ${err.message}`);
    } finally {
      setIsUploadingAudio(false);
    }
  };

  const handleGenerateStoryboard = async () => {
    setErrorMsg(null);

    if (activeTab === 'prompt' && !topicPrompt.trim()) {
      setErrorMsg('Please enter a topic prompt or choose one of the suggestions below.');
      return;
    }
    if (activeTab === 'script' && !scriptText.trim()) {
      setErrorMsg('Please paste or write your script content.');
      return;
    }
    if (activeTab === 'file' && !uploadedFile) {
      setErrorMsg('Please choose a document file to parse.');
      return;
    }
    if (activeTab === 'google' && !googleUrl.trim()) {
      setErrorMsg('Please enter a public Google Docs or Sheets URL.');
      return;
    }
    if (activeTab === 'audio' && !audioTranscript.trim()) {
      setErrorMsg('Please upload an audio file to transcribe first.');
      return;
    }

    setIsGenerating(true);
    setCurrentNotice('Analyzing topic & structuring scene sequence...');

    try {
      const formData = new FormData();
      formData.append('design_style', selectedDesignStyle || 'pixar_3d');
      formData.append('custom_character', customCharacter);
      formData.append('custom_environment', customEnvironment);
      formData.append('voice', selectedVoice || 'Reference Voice Clone (100% Match)');
      formData.append('background_music', selectedMusic || 'inspiring_educational');
      formData.append('target_duration', targetDuration || 120);
      formData.append('generate_images', 'false');
      formData.append('chapter_topic', chapterTopic.trim());
      formData.append('target_audience', targetAudience.trim());
      formData.append('language', videoLanguage);
      formData.append('narration_mode', narrationMode);
      formData.append(
        'avatar_id',
        narrationMode === 'presenter_plus_visuals' ? (selectedAvatarId || 'maya') : ''
      );
      if (narrationMode === 'presenter_plus_visuals' && selectedAvatarId === 'custom' && customAvatar) {
        formData.append('custom_avatar_preview_url', customAvatar.preview_url || '');
        formData.append('custom_avatar_local_path', customAvatar.local_path || '');
        formData.append('custom_avatar_name', customAvatar.name || 'Custom Presenter');
      }

      if (activeTab === 'file' && uploadedFile) {
        formData.append('input_mode', 'document');
        formData.append('file', uploadedFile);
      } else if (activeTab === 'google') {
        formData.append('input_mode', 'google_url');
        formData.append('live_url', googleUrl.trim());
      } else if (activeTab === 'script') {
        formData.append('input_mode', 'script');
        formData.append('script_text', scriptText);
      } else if (activeTab === 'audio') {
        formData.append('input_mode', 'prompt');
        formData.append('topic_prompt', audioTranscript.trim());
      } else {
        formData.append('input_mode', 'prompt');
        formData.append('topic_prompt', topicPrompt);
      }

      setCurrentNotice('Screenwriting storyboard scenes with Groq LLM...');
      const response = await fetch(apiUrl('/api/v1/studio/create-storyboard'), {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error (${response.status})`);
      }

      setCurrentNotice('Crafting visual scene prompts & framing...');
      const data = await response.json();

      if (data && data.scenes) {
        onStoryboardGenerated(data);
      } else {
        throw new Error('Invalid storyboard response received from server.');
      }
    } catch (err) {
      console.error('Storyboard generation error:', err);
      setErrorMsg(err.message || 'Failed to generate storyboard.');
    } finally {
      setIsGenerating(false);
      setCurrentNotice('');
    }
  };

  const scriptWordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const targetWords = Math.round(targetDuration * 2.3);
  const estimatedScenesCount = targetDuration <= 35 ? '2-3' : targetDuration <= 75 ? '4-6' : targetDuration <= 135 ? '7-9' : targetDuration <= 195 ? '10-12' : targetDuration <= 255 ? '13-15' : '16-20';

  return (
    <div className="bg-white border-2 border-blue-200/90 border-t-4 border-t-blue-600 rounded-2xl p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 transition-all shadow-[0_6px_24px_-6px_rgba(37,99,235,0.14)] ring-1 ring-blue-100/80">
      {/* Header with Step Indicator */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 -mx-4 sm:-mx-5 md:-mx-6 -mt-4 sm:-mt-5 md:-mt-6 px-4 sm:px-5 md:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 rounded-t-xl bg-gradient-to-r from-blue-50/95 via-indigo-50/50 to-transparent border-b border-blue-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-md bg-blue-600 text-white shadow-xs shrink-0">
              Step 01
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Production Setup & Scripting
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Choose your video pacing, format, visual art style, and topic description.
          </p>
        </div>

        {/* Input Mode Selector - Mobile 2x2 grid, Desktop row */}
        <div className="grid grid-cols-2 xs:flex sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-300 text-xs font-semibold w-full sm:w-auto gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('prompt')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-center transition ${
              activeTab === 'prompt'
                ? 'bg-white text-blue-700 font-bold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Topic Prompt
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('google')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md flex items-center justify-center gap-1.5 text-center transition ${
              activeTab === 'google'
                ? 'bg-white text-blue-700 font-bold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span>Google Docs / Sheets</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('script')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-center transition ${
              activeTab === 'script'
                ? 'bg-white text-blue-700 font-bold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Paste Script
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('file')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md text-center transition ${
              activeTab === 'file'
                ? 'bg-white text-blue-700 font-bold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            Upload File
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audio')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-md flex items-center justify-center gap-1.5 text-center transition ${
              activeTab === 'audio'
                ? 'bg-white text-blue-700 font-bold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Upload Audio</span>
          </button>
        </div>
      </div>

      {/* Target Video Duration & Dynamic Planning */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Target Video Duration
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono text-slate-700 bg-slate-50 border border-slate-300 px-2.5 sm:px-3 py-1 rounded-md w-full sm:w-auto justify-between sm:justify-start">
            <span>Duration: <strong className="text-slate-900">{targetDuration}s</strong> ({Math.floor(targetDuration / 60)}m {targetDuration % 60}s)</span>
            <span className="text-slate-400 hidden xs:inline">•</span>
            <span>Target Structure: <strong className="text-blue-700 font-semibold">~{estimatedScenesCount} scenes</strong> (~{targetWords} words)</span>
          </div>
        </div>

        {/* Duration Grid Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { sec: 60, label: '60s (1 min)', desc: '~4-6 scenes' },
            { sec: 120, label: '2 Minutes', desc: '~7-9 scenes' },
            { sec: 180, label: '3 Minutes', desc: '~10-12 scenes' },
            { sec: 240, label: '4 Minutes', desc: '~13-15 scenes' },
            { sec: 300, label: '5 Minutes', desc: '~16-20 scenes' },
            { sec: 'custom', label: 'Custom', desc: 'Exact Seconds' }
          ].map((preset) => {
            const isSelected = preset.sec === 'custom' ? isCustomDuration : (!isCustomDuration && targetDuration === preset.sec);
            return (
              <button
                key={String(preset.sec)}
                type="button"
                onClick={() => {
                  if (preset.sec === 'custom') {
                    setIsCustomDuration(true);
                  } else {
                    setIsCustomDuration(false);
                    setTargetDuration(preset.sec);
                  }
                }}
                className={`p-2.5 sm:p-3 rounded-lg border text-left transition ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-700 font-bold'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-400 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold">{preset.label}</div>
                <div className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {preset.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Duration Input */}
        {isCustomDuration && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-slate-50 border border-slate-300 rounded-lg text-xs">
            <Timer className="w-4 h-4 text-amber-500 shrink-0" />
            <div className="flex items-center gap-2 flex-wrap">
              <label className="font-semibold text-slate-700">Exact Duration (Seconds):</label>
              <input
                type="number"
                min="15"
                max="600"
                step="5"
                value={customDurationInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomDurationInput(val);
                  const parsed = parseInt(val, 10);
                  if (!isNaN(parsed) && parsed >= 15 && parsed <= 600) {
                    setTargetDuration(parsed);
                  }
                }}
                className="w-20 bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600"
              />
              <span className="text-slate-500 font-mono text-[11px]">(Range: 15s to 600s)</span>
            </div>
          </div>
        )}
      </div>

      {/* Primary Input Container */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        {/* Language & Narration Mode Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Language</span>
            </div>
            <div className="flex items-center gap-1 bg-white p-0.5 rounded-md border border-slate-300 text-[11px] sm:text-xs font-semibold">
              {[
                { id: 'en', label: 'English' },
                { id: 'ta', label: 'Tamil (தமிழ்)' }
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleLanguageChange(l.id)}
                  className={`px-2.5 py-1 rounded transition cursor-pointer ${
                    videoLanguage === l.id
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Narration Mode</span>
            </div>
            <div className="flex items-center flex-wrap gap-1.5">
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-md border border-slate-300 text-[11px] sm:text-xs font-semibold">
                {[
                  { id: 'story_voiceover', label: 'Pure Story (Voiceover)' },
                  { id: 'presenter_plus_visuals', label: 'On-Screen Narrator + Visuals' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setNarrationMode(m.id)}
                    className={`px-2.5 py-1 rounded transition cursor-pointer ${
                      narrationMode === m.id
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Small Avatar Popup Trigger adjacent to On-Screen Narrator + Visuals */}
              <button
                type="button"
                disabled={narrationMode === 'story_voiceover'}
                onClick={() => setShowAvatarModal(true)}
                title={
                  narrationMode === 'story_voiceover'
                    ? 'Switch Narration Mode to On-Screen Narrator + Visuals to choose an Avatar'
                    : 'Choose Presenter Avatar'
                }
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] sm:text-xs font-bold transition ${
                  narrationMode === 'story_voiceover'
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                    : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-300 text-indigo-700 cursor-pointer shadow-xs'
                }`}
              >
                {selectedAvatar && narrationMode !== 'story_voiceover' ? (
                  <img
                    src={apiUrl(selectedAvatar.preview_url)}
                    alt={selectedAvatar.name}
                    className="w-4 h-4 rounded-full object-cover border border-indigo-300"
                  />
                ) : (
                  <UserCheck className="w-3.5 h-3.5" />
                )}
                <span>Avatar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Presenter Avatar Medium Card (or Disabled Notice in Pure Voiceover) */}
        {narrationMode === 'presenter_plus_visuals' && selectedAvatar ? (
          <div className="bg-gradient-to-r from-indigo-50/70 via-white to-slate-50 border border-indigo-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setShowAvatarModal(true)}
                title="Click to view full avatar & switch presenter"
                className="w-32 h-20 sm:w-40 sm:h-24 rounded-xl overflow-hidden border-2 border-indigo-400 bg-slate-100 shrink-0 shadow-sm hover:ring-2 hover:ring-indigo-500 transition cursor-pointer"
              >
                <img
                  src={apiUrl(selectedAvatar.preview_url)}
                  alt={selectedAvatar.name}
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                    Intro &amp; Outro Presenter
                  </span>
                  {selectedAvatar.gender && (
                    <span className="text-[10px] font-semibold capitalize bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded">
                      {selectedAvatar.gender}
                    </span>
                  )}
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {selectedAvatar.name}
                </div>
                <p className="text-xs text-slate-600">
                  {selectedAvatar.role} — presents Scene 1 (Intro) &amp; Final Scene (Outro) in RBIQ 3D Studio.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAvatarModal(true)}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition cursor-pointer shrink-0"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Change Avatar</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 opacity-60">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                <strong className="font-semibold text-slate-700">Presenter Avatar Disabled</strong> — Pure Story (Voiceover) uses visuals + voiceover only without an on-screen narrator.
              </span>
            </div>
          </div>
        )}

        {/* 4-Avatar + Custom Upload Full-Preview Popup Modal */}
        {showAvatarModal && narrationMode === 'presenter_plus_visuals' && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-1 sm:p-2"
            onClick={() => setShowAvatarModal(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-7xl w-[96vw] max-h-[96vh] overflow-y-auto p-3 sm:p-4 space-y-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-indigo-600" />
                    <span>Choose or Upload Presenter Avatar (Intro &amp; Outro)</span>
                  </h3>
                  <p className="text-xs text-slate-600">
                    Pick a pre-installed presenter or upload your own custom image. They will host Scene 1 (Intro) and the Final Scene (Outro).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Adjustable Image Size Toggle */}
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
                    <span className="px-1.5 text-slate-500">Size:</span>
                    {[
                      { id: 'sm', label: 'S' },
                      { id: 'md', label: 'M' },
                      { id: 'lg', label: 'L' }
                    ].map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setAvatarModalSize(sz.id)}
                        className={`px-2 py-1 rounded-md transition cursor-pointer ${
                          avatarModalSize === sz.id
                            ? 'bg-white text-indigo-700 font-bold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title={`Set card size: ${sz.id.toUpperCase()}`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer transition">
                    {isUploadingAvatar ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{isUploadingAvatar ? 'Uploading...' : 'Upload Custom Avatar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingAvatar}
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleUploadCustomAvatar(e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowAvatarModal(false)}
                    className="group text-black p-1.5 rounded-lg hover:bg-slate-200/80 transition cursor-pointer"
                    title="Close"
                    aria-label="Close avatar selector"
                  >
                    <X className="w-5 h-5 transition-transform duration-300 ease-in-out group-hover:rotate-180" strokeWidth={3} />
                  </button>
                </div>
              </div>

              <div
                className={`grid gap-3 ${
                  avatarModalSize === 'lg'
                    ? 'grid-cols-1 md:grid-cols-2'
                    : avatarModalSize === 'sm'
                      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {[...presetAvatars, ...(customAvatar ? [customAvatar] : [])].map((av) => {
                  const isSelected = selectedAvatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => handleSelectAvatar(av)}
                      className={`group flex flex-col rounded-xl border overflow-hidden text-left transition cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 ring-2 ring-indigo-600 bg-indigo-50/50 shadow-md'
                          : 'border-slate-200 hover:border-indigo-400 hover:shadow-md bg-white'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-200">
                        <img
                          src={apiUrl(av.preview_url)}
                          alt={av.name}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        {isSelected && (
                          <span className="absolute top-2 right-2 flex items-center gap-1 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                            <Check className="w-3 h-3" />
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="p-2 space-y-0.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-sm font-bold text-slate-900 truncate">{av.name}</span>
                          {av.gender && (
                            <span className="text-[10px] font-semibold capitalize bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">
                              {av.gender}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 truncate">{av.role}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {/* TAB 1: Topic Prompt */}
        {activeTab === 'prompt' && (
          <div className="space-y-2.5">
            <label className="text-xs sm:text-sm font-bold text-slate-800 block">
              Topic or Subject Description
            </label>
            <div className="relative">
              <input
                type="text"
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                placeholder="e.g. How the James Webb Space Telescope captures infrared light from early galaxies..."
                className="w-full bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-300 rounded-xl pl-3.5 pr-12 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition"
              />
              {renderChatGptMicButton('prompt', 'absolute right-2 top-1/2 -translate-y-1/2')}
            </div>
            {(isRecording || isTranscribing) && recordingTarget === 'prompt' && (
              <p className="text-[11px] font-medium text-blue-700">
                {isRecording ? 'Listening... Click the red stop button when you finish speaking.' : 'Transcribing your voice with Groq Whisper...'}
              </p>
            )}
            {/* Quick Starters */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-slate-600 font-medium">Suggestions:</span>
              {samplePrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setTopicPrompt(item.prompt)}
                  className="text-[11px] sm:text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 border border-slate-300 text-slate-700 px-2.5 py-1 rounded-md transition font-medium"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Paste Script */}
        {activeTab === 'script' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label className="font-bold text-slate-800">
                Script Content
              </label>
              <span className="font-mono text-xs text-blue-700 font-semibold">
                {scriptWordCount} words
              </span>
            </div>
            <div className="relative">
              <textarea
                rows={5}
                value={scriptText}
                onChange={(e) => setScriptText(e.target.value)}
                placeholder="Paste or write your full script here, or click the mic button to dictate..."
                className="w-full bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-300 rounded-xl p-3 pr-12 pb-10 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 transition font-mono leading-relaxed"
              />
              {renderChatGptMicButton('script', 'absolute right-2.5 bottom-2.5')}
            </div>
            {(isRecording || isTranscribing) && recordingTarget === 'script' && (
              <p className="text-[11px] font-medium text-blue-700">
                {isRecording ? 'Listening... Click the red stop button when you finish speaking.' : 'Transcribing your voice with Groq Whisper...'}
              </p>
            )}
          </div>
        )}

        {/* TAB 5: Upload Audio (Speech-to-Text via Groq Whisper) */}
        {activeTab === 'audio' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs sm:text-sm flex-wrap gap-1">
              <label className="font-bold text-slate-800">Upload Audio to Transcribe</label>
              <span className="font-mono text-[11px] sm:text-xs text-slate-500">MP3, WAV, M4A, WEBM, OGG</span>
            </div>
            <div className="border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/70 hover:bg-slate-50 rounded-lg p-5 sm:p-6 text-center transition cursor-pointer relative">
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                onChange={handleAudioFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              {isTranscribing && recordingTarget === 'audio' ? (
                <div className="flex flex-col items-center gap-2 text-blue-700">
                  <Loader2 className="w-7 h-7 animate-spin" />
                  <span className="text-xs sm:text-sm font-semibold">Transcribing audio with Groq Whisper...</span>
                </div>
              ) : (
                <>
                  <Mic className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 mx-auto mb-2" />
                  {uploadedSpeechFile ? (
                    <div className="text-xs sm:text-sm font-semibold text-slate-900">
                      {uploadedSpeechFile.name} ({(uploadedSpeechFile.size / 1024).toFixed(1)} KB)
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm text-slate-600">
                      Click or drag an audio file here to transcribe your story or lesson prompt
                    </div>
                  )}
                </>
              )}
            </div>
            {audioTranscript && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Transcribed Prompt / Script (Editable)</label>
                <textarea
                  rows={4}
                  value={audioTranscript}
                  onChange={(e) => setAudioTranscript(e.target.value)}
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-300 rounded-lg p-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600 transition leading-relaxed"
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: File Upload */}
        {activeTab === 'file' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs sm:text-sm flex-wrap gap-1">
              <label className="font-bold text-slate-800">Textbook Document Upload</label>
              <span className="font-mono text-[11px] sm:text-xs text-slate-500">PDF, Word, Excel, CSV, TXT</span>
            </div>
            <div className="border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/70 hover:bg-slate-50 rounded-lg p-5 sm:p-6 text-center transition cursor-pointer relative">
              <input
                type="file"
                accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.md"
                onChange={handleDocFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <FileUp className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 mx-auto mb-2" />
              {uploadedFile ? (
                <div className="text-xs sm:text-sm font-semibold text-slate-900">
                  {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
                </div>
              ) : (
                <div className="text-xs sm:text-sm text-slate-600">
                  Click or drag your textbook PDF here to extract lesson content
                </div>
              )}
            </div>

            {/* Chapter / Topic & Target Grade fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Chapter or Specific Topic <span className="font-normal text-slate-500 text-[11px]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={chapterTopic}
                  onChange={(e) => setChapterTopic(e.target.value)}
                  placeholder="e.g. Chapter 4: Photosynthesis or Unit 2: Cell Structure"
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Target School Grade / Audience
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer font-medium"
                >
                  <option value="Primary School (Grade 1-5)">Primary School (Grade 1-5)</option>
                  <option value="Middle School (Grade 6-8)">Middle School (Grade 6-8)</option>
                  <option value="High School (Grade 9-10)">High School (Grade 9-10)</option>
                  <option value="Higher Secondary (Grade 11-12)">Higher Secondary (Grade 11-12)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Google Cloud */}
        {activeTab === 'google' && (
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-bold text-slate-800 block">
              Google Docs or Google Sheets URL
            </label>
            <input
              type="url"
              value={googleUrl}
              onChange={(e) => setGoogleUrl(e.target.value)}
              placeholder="https://docs.google.com/document/d/... (publicly viewable link)"
              className="w-full bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 transition font-mono"
            />
          </div>
        )}
      </div>

      {/* Visual Art Direction */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Visual Art Style
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvancedDesign(!showAdvancedDesign)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition shrink-0"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{showAdvancedDesign ? 'Hide Character Anchor' : 'Custom Character & Setting'}</span>
            <span className="xs:hidden">{showAdvancedDesign ? 'Hide' : 'Custom'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { id: 'pixar_3d', name: '3D Pixar', tag: 'Disney 3D' },
            { id: 'cinematic_realistic', name: 'Cinematic', tag: '35mm Film' },
            { id: 'anime_ghibli', name: 'Studio Ghibli', tag: 'Anime' },
            { id: 'claymation', name: 'Claymation', tag: 'Stop-Motion' },
            { id: 'storybook_watercolor', name: 'Watercolor', tag: 'Storybook' },
            { id: 'cyberpunk_scifi', name: 'Sci-Fi', tag: 'Volumetric' }
          ].map((style) => {
            const isSelected = selectedDesignStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onSelectDesignStyle(style.id)}
                className={`p-2.5 sm:p-3 rounded-lg border text-left transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold border-2'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:border-slate-400 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs sm:text-sm font-semibold">{style.name}</div>
                <div className={`text-[10px] font-mono mt-0.5 ${isSelected ? 'text-blue-700 font-semibold' : 'text-slate-500'}`}>
                  {style.tag}
                </div>
              </button>
            );
          })}
        </div>

        {showAdvancedDesign && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-300 rounded-lg text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Character Anchor (Optional)</label>
              <input
                type="text"
                value={customCharacter}
                onChange={(e) => setCustomCharacter(e.target.value)}
                placeholder="e.g. Young female scientist wearing glasses and white lab coat"
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Environment & Setting (Optional)</label>
              <input
                type="text"
                value={customEnvironment}
                onChange={(e) => setCustomEnvironment(e.target.value)}
                placeholder="e.g. Modern high-tech physics laboratory with hologram displays"
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* Audio & Voice Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-3 border-t border-slate-200">
        {/* Voice Selection */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-300 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800">Voice Narration</span>
            </div>
            {referenceAudioName && (
              <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-semibold truncate max-w-[150px]">
                Custom Reference
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
            <div className="sm:col-span-7">
              <select
                value={selectedVoice}
                onChange={(e) => {
                  userPickedVoiceRef.current = true;
                  onSelectVoice(e.target.value);
                }}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium truncate"
              >
                {referenceAudioUrl && (
                  <option value={selectedVoice}>
                    ★ Cloned Voice ({referenceAudioName})
                  </option>
                )}
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.locale || 'Studio AI'})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-5">
              <label className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded text-xs text-slate-800 cursor-pointer transition font-medium">
                {isUploadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                )}
                <span className="truncate">{referenceAudioName ? 'Replace Voice' : 'Upload Audio (.wav)'}</span>
                <input
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a"
                  onChange={handleReferenceAudioUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Music Track */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-300 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800">Soundtrack & Audio Ducking</span>
          </div>
          <select
            value={selectedMusic}
            onChange={(e) => onSelectMusic(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600 font-medium truncate"
          >
            {musicTracks.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-300 rounded-lg flex items-center gap-2 text-xs text-red-800 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-600 text-center sm:text-left">
          {isGenerating ? (
            <span className="flex items-center justify-center sm:justify-start gap-2 text-blue-700 font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />
              {currentNotice}
            </span>
          ) : (
            <span>Instant AI Screenplay: review dialogue, timing & visual prompts before rendering keyframes.</span>
          )}
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerateStoryboard}
          className={`w-full sm:w-auto px-5 sm:px-7 py-3 rounded-xl text-xs sm:text-sm font-bold text-white transition flex items-center justify-center gap-2 shadow-none shrink-0 ${
            isGenerating
              ? 'bg-slate-300 text-slate-500 border border-slate-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99] border border-blue-700'
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Drafting Storyboard Scenes...</span>
            </>
          ) : (
            <>
              <Clapperboard className="w-4 h-4 shrink-0" />
              <span>Draft Storyboard & Prompts (Instant)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
