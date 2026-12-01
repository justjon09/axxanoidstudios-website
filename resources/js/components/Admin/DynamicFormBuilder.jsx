import React, { useState } from 'react';
import { Image as ImageIcon, Lock, X } from 'lucide-react';
import MediaManagerModal from './MediaManagerModal';

const extractInOptions = (rules) => {
  if (!rules) return null;
  const match = rules.match(/(?:^|\|)in:([^|]+)/);
  if (!match) return null;
  return match[1].split(',').map((opt) => opt.trim()).filter(Boolean);
};

const parseJsonArrayInput = (raw) => {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed;
    } catch (_) {
      // Fall back to comma-separated parsing while typing
    }
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const DynamicFormBuilder = ({ schema, formData = {}, onChange }) => {
  const [activeMediaField, setActiveMediaField] = useState(null);
  const [jsonDrafts, setJsonDrafts] = useState({});

  const handleMediaSelect = (mediaItem) => {
    if (!activeMediaField) return;
    const fieldDef = schema?.fields?.find((f) => f.handle === activeMediaField);
    const expectsId =
      fieldDef?.validation_rules?.includes('integer') ||
      fieldDef?.validation_rules?.includes('exists:media') ||
      activeMediaField.endsWith('_id');

    onChange(activeMediaField, expectsId ? mediaItem.id : mediaItem.file_path);
    setActiveMediaField(null);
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
          rows={6}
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
            const enumOptions = extractInOptions(field.validation_rules);
            const isDate = field.validation_rules?.split('|').includes('date');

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

                {/* TEXT (auto-renders <select> for `in:...` rules or date input for `date` rules) */}
                {field.field_type === 'text' && enumOptions ? (
                  <select
                    required={isRequired}
                    value={value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
                  >
                    <option value="">Select {field.label}...</option>
                    {enumOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.field_type === 'text' ? (
                  <input
                    type={isDate ? 'date' : 'text'}
                    required={isRequired}
                    value={value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
                  />
                ) : null}

                {/* TEXTAREA */}
                {field.field_type === 'textarea' && (
                  <textarea
                    rows={4}
                    required={isRequired}
                    value={value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                )}

                {/* WYSIWYG / RICH HTML */}
                {field.field_type === 'wysiwyg' && (
                  <textarea
                    rows={7}
                    required={isRequired}
                    value={value || ''}
                    onChange={(e) => onChange(field.handle, e.target.value)}
                    placeholder="Enter HTML or formatted narrative content..."
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                )}

                {/* JSON / ARRAY */}
                {field.field_type === 'json' && (
                  <textarea
                    rows={3}
                    required={isRequired}
                    value={
                      jsonDrafts[field.handle] !== undefined
                        ? jsonDrafts[field.handle]
                        : Array.isArray(value)
                        ? value.join(', ')
                        : value && typeof value === 'object'
                        ? JSON.stringify(value)
                        : value || ''
                    }
                    onChange={(e) => {
                      const raw = e.target.value;
                      setJsonDrafts((prev) => ({ ...prev, [field.handle]: raw }));
                      onChange(field.handle, parseJsonArrayInput(raw));
                    }}
                    placeholder="Comma-separated items (e.g., Laravel 11, React 19, MariaDB) or JSON array"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                )}

                {/* NUMBER */}
                {field.field_type === 'number' && (
                  <input
                    type="number"
                    step="any"
                    required={isRequired}
                    value={value ?? ''}
                    onChange={(e) =>
                      onChange(
                        field.handle,
                        e.target.value === '' ? null : Number(e.target.value)
                      )
                    }
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-sky-500 focus:outline-none"
                  />
                )}

                {/* TOGGLE / BOOLEAN */}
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

                {/* MEDIA (Supports both Media ID and URL path) */}
                {field.field_type === 'media' && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Select from Media Library..."
                        value={value ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          const expectsId =
                            field.validation_rules?.includes('integer') ||
                            field.handle.endsWith('_id');
                          onChange(
                            field.handle,
                            expectsId ? (v === '' ? null : Number(v)) : v
                          );
                        }}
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
                      {value !== null && value !== undefined && value !== '' && (
                        <button
                          type="button"
                          onClick={() => onChange(field.handle, null)}
                          className="p-2 rounded bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition cursor-pointer"
                          title="Clear media"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {typeof value === 'string' && value.startsWith('/') && (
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
            placeholder="Defaults to meta_description / executive_summary excerpt..."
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