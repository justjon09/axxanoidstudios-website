import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, UploadCloud, FileText, Check } from 'lucide-react';

const MediaManagerModal = ({ isOpen, onClose, onSelect }) => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setError('');
      axios
        .get('/api/admin/media')
        .then((response) => {
          setMediaList(Array.isArray(response.data) ? response.data : []);
        })
        .catch(() => {
          setError('Failed to load media library.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setError('');
    try {
      const response = await axios.post('/api/admin/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMediaList((prev) => [response.data, ...prev]);
    } catch (err) {
      const validationErrors = err.response?.data;
      const detail =
        typeof validationErrors === 'object'
          ? Object.values(validationErrors).flat().join(' ')
          : 'Upload failed. Max size 10MB (jpg, png, webp, pdf, doc, docx).';
      setError(detail);
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 w-full max-w-4xl rounded-lg flex flex-col max-h-[82vh] shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold font-mono text-white">
              MEDIA_DAM // ASSET LIBRARY
            </h2>
            <p className="text-xs font-mono text-slate-400">
              Synchronous storage in `/public/storage/uploads` with auto-generated 300px thumbnails.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-slate-400">
            {error ? <span className="text-red-400">{error}</span> : `${mediaList.length} assets indexed`}
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-semibold cursor-pointer transition">
            <UploadCloud className="w-4 h-4" />
            <span>{isUploading ? 'Uploading & Processing...' : 'Upload Asset'}</span>
            <input
              type="file"
              onChange={handleFileChange}
              disabled={isUploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="text-center py-12 font-mono text-xs text-slate-500">
              Loading assets...
            </div>
          ) : mediaList.length === 0 ? (
            <div className="text-center py-12 font-mono text-xs text-slate-500">
              No media uploaded yet. Click "Upload Asset" above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {mediaList.map((item) => {
                const isImage = item.mime_type?.startsWith('image/');
                const previewSrc = item.responsive_variants?.thumb || item.file_path;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="group cursor-pointer rounded border border-slate-800 bg-slate-950 hover:border-sky-500 overflow-hidden transition flex flex-col justify-between"
                  >
                    <div className="h-32 bg-slate-900 flex items-center justify-center overflow-hidden relative">
                      {isImage ? (
                        <img
                          src={previewSrc}
                          alt={item.file_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                        />
                      ) : (
                        <FileText className="w-10 h-10 text-slate-600" />
                      )}
                      <div className="absolute inset-0 bg-sky-500/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded bg-slate-950/90 text-sky-400 font-mono text-xs flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Select
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 border-t border-slate-800/80">
                      <div className="text-xs font-mono text-slate-200 truncate" title={item.file_name}>
                        {item.file_name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                        {item.file_path}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaManagerModal;