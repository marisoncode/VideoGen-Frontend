import React, { useState, useEffect } from 'react';
import { Film, Trash2, Download, Play, RefreshCw, HardDrive, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { apiUrl } from '../api';

export default function CreatedVideosView({ onBackToStudio }) {
  const [videos, setVideos] = useState([]);
  const [totalSizeMb, setTotalSizeMb] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingFile, setDeletingFile] = useState(null);
  const [playingFile, setPlayingFile] = useState(null);
  const [error, setError] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/v1/videos/list'));
      if (!res.ok) throw new Error('Failed to load created videos');
      const data = await res.json();
      setVideos(Array.isArray(data.videos) ? data.videos : []);
      setTotalSizeMb(data.total_size_mb || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleDelete = async (video) => {
    const confirmed = window.confirm(
      `Permanently delete "${video.title}" (${video.size_mb} MB)?\n\nThis will remove the MP4 file from disk and cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingFile(video.filename);
    try {
      const res = await fetch(apiUrl(`/api/v1/videos/${encodeURIComponent(video.filename)}`), {
        method: 'DELETE'
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Delete failed');
      }
      if (playingFile === video.filename) {
        setPlayingFile(null);
      }
      await fetchVideos();
    } catch (err) {
      alert(`Could not delete video: ${err.message}`);
    } finally {
      setDeletingFile(null);
    }
  };

  const formatDate = (ts) => {
    if (!ts) return '';
    try {
      return new Date(ts * 1000).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="bg-white border-2 border-indigo-200/90 border-t-4 border-t-indigo-600 rounded-2xl p-4 sm:p-6 space-y-5 shadow-[0_6px_24px_-6px_rgba(79,70,229,0.14)] ring-1 ring-indigo-100/80">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 px-4 sm:px-6 pt-4 sm:pt-5 pb-4 rounded-t-xl bg-gradient-to-r from-indigo-50/95 via-blue-50/45 to-transparent border-b border-indigo-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Film className="w-4 h-4" />
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Created Videos Library
            </h2>
            <span className="text-[11px] font-mono font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded-full">
              {videos.length} {videos.length === 1 ? 'Video' : 'Videos'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Only finally rendered 1080p MP4 videos appear here. Play, download, or permanently delete to free disk space.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1.5 text-xs font-mono font-semibold bg-white text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
            <HardDrive className="w-3.5 h-3.5 text-indigo-600" />
            <span>{totalSizeMb} MB Used</span>
          </span>
          <button
            type="button"
            onClick={fetchVideos}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition shadow-2xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-500 space-y-2.5">
          <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
          <span className="text-xs font-semibold">Loading created videos...</span>
        </div>
      ) : videos.length === 0 ? (
        <div className="py-14 text-center space-y-3 bg-slate-50/70 rounded-xl border border-dashed border-slate-300">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
            <Film className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">No Created Videos Yet</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Once you approve a storyboard and complete rendering in Studio, your final 1080p MP4 videos will appear here.
            </p>
          </div>
          {onBackToStudio && (
            <button
              type="button"
              onClick={onBackToStudio}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-xs cursor-pointer"
            >
              Go to Studio
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.map((v) => {
            const isPlaying = playingFile === v.filename;
            const isDeleting = deletingFile === v.filename;
            return (
              <div
                key={v.filename}
                className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/60 hover:bg-white hover:border-indigo-300 transition shadow-2xs flex flex-col justify-between"
              >
                {/* Video Preview / Player */}
                <div className="aspect-video bg-slate-950 relative flex items-center justify-center overflow-hidden">
                  {isPlaying ? (
                    <video
                      src={apiUrl(v.stream_url)}
                      controls
                      autoPlay
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingFile(v.filename)}
                      className="group w-full h-full relative flex flex-col items-center justify-center text-white transition cursor-pointer bg-slate-900 overflow-hidden"
                    >
                      {v.thumbnail_url ? (
                        <img
                          src={apiUrl(v.thumbnail_url)}
                          alt={v.title}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <video
                          src={`${apiUrl(v.stream_url)}#t=1.5`}
                          preload="metadata"
                          muted
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition" />
                      <div className="relative z-10 flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-full bg-indigo-600/95 group-hover:bg-indigo-500 group-hover:scale-110 transition flex items-center justify-center text-white shadow-xl border border-white/25">
                          <Play className="w-5 h-5 ml-0.5 fill-white" />
                        </div>
                        <span className="text-[11px] font-bold text-white bg-black/60 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/15">
                          Click to Play 1080p
                        </span>
                      </div>
                    </button>
                  )}
                </div>

                {/* Metadata & Actions */}
                <div className="p-3.5 sm:p-4 space-y-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
                      {v.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formatDate(v.created_at)}
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">{v.size_mb} MB</span>
                      {v.scene_count && (
                        <>
                          <span>•</span>
                          <span>{v.scene_count} Scenes</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={apiUrl(v.download_url)}
                      download={v.filename}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download MP4</span>
                    </a>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(v)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 hover:border-red-600 transition cursor-pointer disabled:opacity-50"
                      title="Permanently delete this video from disk"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
