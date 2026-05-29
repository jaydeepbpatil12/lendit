import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Loader2, Tag, AlignLeft, Type, ChevronDown,
  Camera, Upload, ImagePlus, Trash2, IndianRupee, LayoutGrid,
  ZapOff, RefreshCw
} from 'lucide-react';
import api from '../utils/api';
import { compressImage } from '../utils/compressImage';

const CATEGORIES = ['Books', 'Electronics', 'Clothing', 'Furniture', 'Sports', 'Other'];
const STATUSES = [
  { value: 'sale',  label: 'For Sale' },
  { value: 'rent',  label: 'For Rent' },
  { value: 'both',  label: 'Both (Sale & Rent)' },
];
const MIN_PHOTOS = 2;
const MAX_PHOTOS = 4;

/* ─── Helpers ─── */
const inputCls = (err) =>
  `w-full bg-white/5 border ${err ? 'border-red-500/70' : 'border-white/10'} rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500
  focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-500/60 transition-all`;

const FieldWrap = ({ icon: Icon, label, id, error, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-xs font-medium text-slate-300 uppercase tracking-wide">{label}</label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"><Icon size={15} /></span>
      {children}
    </div>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

/* ─── In-Browser Camera Modal ─── */
function CameraModal({ onCapture, onClose }) {
  const videoRef   = useRef(null);
  const canvasRef  = useRef(null);
  const streamRef  = useRef(null);
  const [ready, setReady]             = useState(false);
  const [camError, setCamError]       = useState('');
  const [facingMode, setFacingMode]   = useState('environment');

  const startCamera = useCallback(async (mode) => {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    setCamError('');
    setReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => { videoRef.current.play(); setReady(true); };
      }
    } catch {
      setCamError('Camera access denied. Please allow camera permission in your browser and try again.');
    }
  }, []);

  useEffect(() => {
    startCamera(facingMode);
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop()); };
  }, [facingMode, startCamera]);

  const capturePhoto = async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const raw = canvas.toDataURL('image/jpeg', 0.9);
    const compressed = await compressImage(raw);
    onCapture(compressed);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-surface-900 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <span className="text-white font-semibold text-sm flex items-center gap-2">
            <Camera size={16} className="text-brand-400" /> Take a Photo
          </span>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={18} /></button>
        </div>

        <div className="relative bg-black aspect-video">
          {camError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <ZapOff size={36} className="text-red-400" />
              <p className="text-red-400 text-sm">{camError}</p>
              <button onClick={() => startCamera(facingMode)} className="text-xs gradient-brand text-white px-4 py-2 rounded-xl flex items-center gap-1.5">
                <RefreshCw size={12} /> Try Again
              </button>
            </div>
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          )}
        </div>

        <div className="flex items-center justify-center gap-6 px-6 py-5 bg-surface-900">
          <button onClick={() => setFacingMode((m) => m === 'environment' ? 'user' : 'environment')}
            disabled={!!camError}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all disabled:opacity-40"
            title="Flip camera">
            <RefreshCw size={16} />
          </button>

          <button onClick={capturePhoto} disabled={!ready || !!camError}
            className="w-16 h-16 rounded-full border-4 border-white hover:scale-95 active:scale-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            title="Capture">
            <div className="w-12 h-12 rounded-full gradient-brand" />
          </button>

          <button onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-red-500/30 text-white hover:text-red-400 flex items-center justify-center transition-all"
            title="Cancel">
            <X size={18} />
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

/* ─── Photo Upload Panel ─── */
function PhotoUploadPanel({ images, onChange, error }) {
  const fileInputRef        = useRef(null);
  const [showCamera, setShowCamera] = useState(false);
  const [compressing, setCompressing] = useState(false);

  const addFiles = useCallback(async (files) => {
    const remaining = MAX_PHOTOS - images.length;
    if (remaining <= 0) return;
    const toProcess = Array.from(files).slice(0, remaining).filter((f) => f.type.startsWith('image/'));
    if (!toProcess.length) return;

    setCompressing(true);
    try {
      const compressed = await Promise.all(toProcess.map((f) => compressImage(f)));
      onChange((prev) => [...prev, ...compressed].slice(0, MAX_PHOTOS));
    } finally {
      setCompressing(false);
    }
  }, [images.length, onChange]);

  const handleCapture = (dataUrl) => {
    onChange((prev) => [...prev, dataUrl].slice(0, MAX_PHOTOS));
    setShowCamera(false);
  };

  const removeImage = (idx) => onChange((prev) => prev.filter((_, i) => i !== idx));
  const canAdd = images.length < MAX_PHOTOS;

  return (
    <>
      {showCamera && <CameraModal onCapture={handleCapture} onClose={() => setShowCamera(false)} />}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-medium text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
            <ImagePlus size={13} /> Snapshots &amp; Shots
          </label>
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${images.length < MIN_PHOTOS ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
            {images.length}/{MAX_PHOTOS} · min {MIN_PHOTOS} required
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {images.map((src, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              <button type="button" onClick={() => removeImage(i)}
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Trash2 size={16} className="text-red-400" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-brand-500/80 text-white px-1.5 py-0.5 rounded-md">Cover</span>
              )}
            </div>
          ))}

          {canAdd && (
            <div className="aspect-square rounded-xl border-2 border-dashed border-white/15 flex flex-col items-center justify-center gap-1.5">
              {compressing ? (
                <Loader2 size={16} className="animate-spin text-brand-400" />
              ) : (
                <>
                  <p className="text-[10px] text-slate-500 font-medium">Add photo</p>
                  <div className="flex gap-1.5">
                    <button type="button" title="Open camera" onClick={() => setShowCamera(true)}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-brand-500/20 text-slate-400 hover:text-brand-400 flex items-center justify-center transition-all">
                      <Camera size={15} />
                    </button>
                    <button type="button" title="Upload from device" onClick={() => fileInputRef.current?.click()}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-accent-500/20 text-slate-400 hover:text-accent-400 flex items-center justify-center transition-all">
                      <Upload size={15} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />

        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    </>
  );
}

/* ─── Main Modal ─── */
export default function ListingFormModal({ onClose, onSuccess, editItem = null }) {
  const [form, setForm] = useState({
    title:       editItem?.title       || '',
    description: editItem?.description || '',
    salePrice:   editItem?.salePrice   ?? '',
    rentPrice:   editItem?.rentPrice   ?? '',
    category:    editItem?.category    || 'Other',
    status:      editItem?.status      || 'sale',
  });
  const [images, setImages]     = useState(editItem?.images || []);
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);
  const overlayRef              = useRef(null);

  const handleOverlayClick = (e) => { if (e.target === overlayRef.current) onClose(); };
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
    setApiError('');
  };

  const setStatus = (val) => {
    setForm((p) => ({ ...p, status: val }));
    setErrors((p) => ({ ...p, salePrice: '', rentPrice: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim())       errs.title       = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (images.length < MIN_PHOTOS) errs.images = `Add at least ${MIN_PHOTOS} photos`;

    const needsSale = form.status === 'sale' || form.status === 'both';
    const needsRent = form.status === 'rent' || form.status === 'both';
    if (needsSale && (form.salePrice === '' || isNaN(form.salePrice) || Number(form.salePrice) < 0))
      errs.salePrice = 'Enter a valid selling price (₹)';
    if (needsRent && (form.rentPrice === '' || isNaN(form.rentPrice) || Number(form.rentPrice) < 0))
      errs.rentPrice = 'Enter a valid rent per day (₹)';

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');
    try {
      const payload = {
        title:       form.title.trim(),
        description: form.description.trim(),
        salePrice:   (form.status === 'sale' || form.status === 'both') ? Number(form.salePrice) : null,
        rentPrice:   (form.status === 'rent' || form.status === 'both') ? Number(form.rentPrice) : null,
        category:    form.category,
        status:      form.status,
        images,
      };

      if (editItem) {
        await api.put(`/items/${editItem._id}`, payload);
      } else {
        await api.post('/items', payload);
      }

      // Success: refresh parent list then close
      await onSuccess();
      onClose();
    } catch (err) {
      console.error('Save listing error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to save listing. Please try again.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  const needsSale = form.status === 'sale' || form.status === 'both';
  const needsRent = form.status === 'rent' || form.status === 'both';

  return (
    <div ref={overlayRef} onClick={handleOverlayClick}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg glass rounded-2xl shadow-2xl overflow-hidden animate-in">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h2 className="font-display text-lg font-bold gradient-text">
            {editItem ? 'Edit Listing' : 'List a New Item'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[78vh] overflow-y-auto">

          {apiError && (
            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-1" />
              <span>{apiError}</span>
            </div>
          )}

          <FieldWrap icon={Type} label="Title" id="title" error={errors.title}>
            <input id="title" name="title" value={form.title} onChange={handleChange}
              placeholder="e.g. Engineering Mathematics Textbook" className={inputCls(errors.title)} />
          </FieldWrap>

          <div className="space-y-1.5">
            <label htmlFor="description" className="block text-xs font-medium text-slate-300 uppercase tracking-wide">Description</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-slate-400"><AlignLeft size={15} /></span>
              <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={3}
                placeholder="Condition, edition, what's included…"
                className={`w-full bg-white/5 border ${errors.description ? 'border-red-500/70' : 'border-white/10'} rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/60 resize-none transition-all`} />
            </div>
            {errors.description && <p className="text-xs text-red-400">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FieldWrap icon={Tag} label="Category" id="category" error={errors.category}>
              <select id="category" name="category" value={form.category} onChange={handleChange}
                className={`${inputCls(errors.category)} appearance-none cursor-pointer`}>
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-surface-900">{c}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </FieldWrap>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300 uppercase tracking-wide flex items-center gap-1">
                <LayoutGrid size={12} /> Listing Type
              </label>
              <div className="flex flex-col gap-1.5">
                {STATUSES.map((s) => (
                  <button key={s.value} type="button" onClick={() => setStatus(s.value)}
                    className={`py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                      form.status === s.value
                        ? 'gradient-brand text-white border-transparent'
                        : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`grid gap-4 ${needsSale && needsRent ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {needsSale && (
              <FieldWrap icon={IndianRupee} label="Selling Price (₹)" id="salePrice" error={errors.salePrice}>
                <input id="salePrice" name="salePrice" type="number" min="0" value={form.salePrice}
                  onChange={handleChange} placeholder="e.g. 250" className={inputCls(errors.salePrice)} />
              </FieldWrap>
            )}
            {needsRent && (
              <FieldWrap icon={IndianRupee} label="Rent / Day (₹)" id="rentPrice" error={errors.rentPrice}>
                <input id="rentPrice" name="rentPrice" type="number" min="0" value={form.rentPrice}
                  onChange={handleChange} placeholder="e.g. 30" className={inputCls(errors.rentPrice)} />
              </FieldWrap>
            )}
          </div>

          <PhotoUploadPanel images={images} onChange={setImages} error={errors.images} />

          <button type="submit" disabled={loading}
            className="w-full gradient-brand text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2
            hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed">
            {loading
              ? <><Loader2 size={17} className="animate-spin" /> Saving…</>
              : editItem ? 'Save Changes' : 'Publish Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}
