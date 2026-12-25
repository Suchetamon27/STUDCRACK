import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, Sparkles, Trash2, X, Check } from 'lucide-react';
import { Avatar } from './Primitives';

/**
 * Resize and center-crop an image file/video frame into a crisp 256x256 JPEG data URL
 * so real profile photos save quickly in Firestore / localStorage without bloating size.
 */
function cropToSquareDataUrl(source, sourceWidth, sourceHeight, size = 256, quality = 0.84) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const minSide = Math.min(sourceWidth, sourceHeight);
  const sx = (sourceWidth - minSide) / 2;
  const sy = (sourceHeight - minSide) / 2;
  ctx.drawImage(source, sx, sy, minSide, minSide, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', quality);
}

function fileToCroppedAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          resolve(cropToSquareDataUrl(img, img.naturalWidth, img.naturalHeight));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Could not decode selected image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function AvatarPicker({
  avatarUrl,
  avatarSeed,
  onChangePhoto,
  onShuffleSeed,
  compact = false,
}) {
  const photoInputRef = useRef(null);
  const mobileCameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState('user');
  const [cameraError, setCameraError] = useState('');
  const [capturedPreview, setCapturedPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!cameraOpen || capturedPreview) {
      stopCamera();
      return;
    }

    let cancelled = false;
    setCameraError('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera not supported here. Use "Photos" or mobile camera capture.');
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode, width: { ideal: 640 }, height: { ideal: 640 } }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError('Camera permission denied or no camera detected. You can pick from Photos instead.');
        }
      });

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [cameraOpen, facingMode, capturedPreview]);

  const handleOpenCamera = () => {
    setCapturedPreview(null);
    setCameraError('');
    if (navigator.mediaDevices?.getUserMedia) {
      setCameraOpen(true);
    } else {
      mobileCameraInputRef.current?.click();
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const dataUrl = cropToSquareDataUrl(video, video.videoWidth, video.videoHeight);
    setCapturedPreview(dataUrl);
  };

  const handleConfirmCaptured = () => {
    if (capturedPreview) {
      onChangePhoto(capturedPreview);
    }
    setCapturedPreview(null);
    setCameraOpen(false);
    stopCamera();
  };

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToCroppedAvatar(file);
      onChangePhoto(dataUrl);
    } catch {
      setCameraError('Could not process that image file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className={`flex ${compact ? 'items-center gap-4' : 'flex-col items-center gap-3'}`}>
        <div className="relative group shrink-0">
          <div className="rounded-full p-1 bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 shadow-lg">
            <Avatar src={avatarUrl} seed={avatarSeed} size={compact ? 'lg' : 'xl'} />
          </div>
          <button
            type="button"
            onClick={handleOpenCamera}
            title="Take photo with camera"
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900 transition-transform active:scale-90"
          >
            <Camera size={14} />
          </button>
        </div>

        <div className={`flex flex-wrap gap-2 ${compact ? 'justify-start' : 'justify-center'}`}>
          <button
            type="button"
            disabled={busy}
            onClick={handleOpenCamera}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
          >
            <Camera size={14} /> Camera
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => photoInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
          >
            <ImageIcon size={14} /> Photos
          </button>

          {avatarUrl ? (
            <button
              type="button"
              onClick={() => onChangePhoto(null)}
              title="Remove custom photo"
              className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Trash2 size={13} /> Remove
            </button>
          ) : (
            onShuffleSeed && (
              <button
                type="button"
                onClick={onShuffleSeed}
                className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Sparkles size={13} /> Shuffle
              </button>
            )
          )}
        </div>
      </div>

      {/* Hidden inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePicked}
        className="hidden"
      />
      <input
        ref={mobileCameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFilePicked}
        className="hidden"
      />

      {/* Live Camera Capture Overlay */}
      {cameraOpen && (
        <div className="fixed inset-0 z-[2600] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 anim-fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <header className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Camera size={17} className="text-indigo-500" /> Take Profile Photo
              </h4>
              <button
                type="button"
                onClick={() => {
                  setCapturedPreview(null);
                  setCameraOpen(false);
                  stopCamera();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </header>

            <div className="p-4 space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                {capturedPreview ? (
                  <img src={capturedPreview} alt="Captured preview" className="w-full h-full object-cover" />
                ) : cameraError ? (
                  <div className="p-6 text-center space-y-3 text-slate-300">
                    <p className="text-xs leading-relaxed">{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCameraOpen(false);
                        mobileCameraInputRef.current?.click();
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                    >
                      Use Device Camera / Photos
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
                    />
                    <div className="pointer-events-none absolute inset-6 rounded-full border-2 border-white/60 border-dashed" />
                  </>
                )}
              </div>

              {capturedPreview ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCapturedPreview(null)}
                    className="py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Retake
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCaptured}
                    className="py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Check size={15} /> Use Photo
                  </button>
                </div>
              ) : (
                !cameraError && (
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
                      className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      title="Switch camera"
                    >
                      <RefreshCw size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={handleCaptureFrame}
                      className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-glow-brand active:scale-95"
                    >
                      <Camera size={16} /> Capture
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
