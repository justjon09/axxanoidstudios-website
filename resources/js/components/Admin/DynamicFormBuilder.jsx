import React, { useState } from 'react';
import { Image as ImageIcon, Lock, X } from 'lucide-react';
import MediaManagerModal from './MediaManagerModal';

const DynamicFormBuilder = ({ schema, formData = {}, onChange }) => {
  const [activeMediaField, setActiveMediaField] = useState(null);

  const handleMediaSelect = (mediaItem) => {
    if (activeMediaField) {
      onChange(activeMediaField, mediaItem.file_path);
      setActiveMediaField(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Universal Blueprint Field: main_body */}
      <div className="p-5 rounded border border-slate-800 bg-slate-900/50 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <label className="text-sm font-semibold text-white flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Main Body Content (Universal Base Narrative)</span>
          </label>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
            Pull Name: main_body
          </span>
        </div>
        <textarea
          rows={7}
          placeholder="Primary narrative content, HTML, or markdown body..."
          className="w-full px-3 py-2.5 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
          value={formData.main_body || ''}
          onChange={(e) => onChange('main_body', e.target.value)}
        />
      </div>

      {/* Schema-Specific Dynamic Fields */}
      {schema?.fields && schema.fields.length > 0 && (
        <div className="p-5 rounded border border-slate-800 bg-slate-900/50 space-y-5">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800 pb-2">
            Schema Blueprint Fields ({schema.fields.length})
          </h3>

          {schema.fields.map((field) => {
            const value = formData[field.handle];
            const isRequired = field.validation_rules?.includes('required');

            return (
              <div key={field.id} className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <label className="text-sm font-medium text-slate-200">
                    {field.label}{' '}
                    {isRequired && <span className="text-sky-400 font-mono">*</span>}
                    <span className="ml-2 text-xs font-mono text-slate-500">
                      ({field.field_type})
                    </span>
                  </label>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                    Pull Name: {field.handle}
                  </span>
                </div>

                {field.field_type === 'text' && (
                  <input
                    type="text"
                    required={isRequired}
                    value={value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
                  />
                )}

                {(field.field_type === 'textarea' ||
                  field.field_type === 'wysiwyg' ||
                  field.field_type === 'json') && (
                  <textarea
                    rows={field.field_type === 'wysiwyg' ? 6 : 4}
                    required={isRequired}
                    value={typeof value === 'object' ? JSON.stringify(value, null, 2) : value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    placeholder={
                      field.field_type === 'json'
                        ? 'Enter JSON payload or comma-separated list...'
                        : ''
                    }
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                )}

                {field.field_type === 'number' && (
                  <input
                    type="number"
                    step="any"
                    required={isRequired}
                    value={value ?? ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
                  />
                )}

                {(field.field_type === 'boolean' || field.field_type === 'toggle') && (
                  <label className="inline-flex items-center gap-2.5 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(e) => onChange(field.handle, e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-sky-500"
                    />
                    <span className="text-xs font-mono text-slate-300">
                      {value ? 'Active / True' : 'Inactive / False'}
                    </span>
                  </label>
                )}

                {field.field_type === 'media' && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="/storage/uploads/..."
                        value={value || ''}
                        onChange={(e) => onChange(field.handle, e.target.value)}
                        className="flex-1 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveMediaField(field.handle)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs font-semibold transition cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>Media Library</span>
                      </button>
                      {value && (
                        <button
                          type="button"
                          onClick={() => onChange(field.handle, '')}
                          className="p-2 rounded bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition cursor-pointer"
                          title="Clear media"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {value && (
                      <div className="p-2 rounded border border-slate-800 bg-slate-950 inline-block">
                        <img
                          src={value}
                          alt={field.label}
                          className="h-24 w-auto object-contain rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Standardized SEO & Open Graph Metadata */}
      <div className="p-5 rounded border border-slate-800 bg-slate-900/50 space-y-4">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800 pb-2">
          SEO & Open Graph Metadata (Type-Based Fallbacks Apply If Blank)
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono text-slate-300">SEO Title</label>
              <span className="text-xs font-mono text-emerald-400">Pull Name: seo_title</span>
            </div>
            <input
              type="text"
              placeholder="Defaults to Entry Title | Category — Axxanoid Studios"
              value={formData.seo_title || ''}
              onChange={(e) => onChange('seo_title', e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono text-slate-300">Canonical URL</label>
              <span className="text-xs font-mono text-emerald-400">Pull Name: canonical_url</span>
            </div>
            <input
              type="text"
              placeholder="https://axxanoidstudios.com/work/..."
              value={formData.canonical_url || ''}
              onChange={(e) => onChange('canonical_url', e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-slate-300">Meta Description</label>
            <span className="text-xs font-mono text-emerald-400">Pull Name: seo_description</span>
          </div>
          <textarea
            rows={2}
            placeholder="Defaults to entry summary or main_body excerpt..."
            value={formData.seo_description || ''}
            onChange={(e) => onChange('seo_description', e.target.value)}
            className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-slate-300">Open Graph Image</label>
            <span className="text-xs font-mono text-emerald-400">Pull Name: og_image</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="/storage/uploads/..."
              value={formData.og_image || ''}
              onChange={(e) => onChange('og_image', e.target.value)}
              className="flex-1 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setActiveMediaField('og_image')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 font-mono text-xs font-semibold transition cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Library</span>
            </button>
          </div>
        </div>
      </div>

      <MediaManagerModal
        isOpen={Boolean(activeMediaField)}
        onClose={() => setActiveMediaField(null)}
        onSelect={handleMediaSelect}
      />
    </div>
  );
};

export default DynamicFormBuilder;