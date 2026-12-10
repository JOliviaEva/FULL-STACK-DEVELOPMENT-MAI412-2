import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { tagApi } from '../../api/services';
import { plural } from '../../lib/format';

// Full CRUD for tags: create, rename, recolour, delete
export default function TagManagerModal({ open, onClose }) {
  const { tags, refreshTags, refreshPlaylists, refreshFolders } = useLibrary();
  const toast = useToast();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // { id, name }

  const create = async (e) => {
    e.preventDefault();
    const clean = name.trim().replace(/^#/, '');
    if (!clean) return setError('Type a tag name');
    if (clean.length > 24) return setError('Tag must be 24 characters or less');
    if (tags.some((t) => t.name.toLowerCase() === clean.toLowerCase())) return setError(`#${clean} already exists`);
    setBusy(true);
    try {
      const res = await tagApi.create({ name: clean });
      toast.success(res.message);
      setName('');
      setError('');
      refreshTags();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const rename = async () => {
    if (!editing.name.trim()) return;
    try {
      await tagApi.update(editing.id, { name: editing.name });
      toast.success('Tag renamed');
      setEditing(null);
      refreshTags();
      refreshPlaylists();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (tag) => {
    try {
      const res = await tagApi.remove(tag._id);
      toast.success(res.message);
      refreshTags();
      refreshPlaylists();
      refreshFolders();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Manage tags" subtitle="Tags group playlists and power smart folders.">
      <form onSubmit={create} noValidate className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint">#</span>
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="New tag, e.g. Roadtrip"
            aria-label="New tag name"
            aria-invalid={Boolean(error)}
            className={`w-full rounded-md bg-[#1f1f1f] py-2.5 pl-7 pr-3 text-sm outline-none ring-1 ${error ? 'ring-danger' : 'ring-white/15 focus:ring-2 focus:ring-white'}`}
          />
        </div>
        <Button type="submit" variant="white" icon={Plus} loading={busy}>Add</Button>
      </form>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}

      <ul className="mt-5 max-h-80 space-y-1 overflow-y-auto">
        {tags.length === 0 && <li className="py-6 text-center text-sm text-muted">No tags yet.</li>}
        {tags.map((t) => (
          <li key={t._id} className="group flex items-center gap-3 rounded-md px-2 py-2 hover:bg-white/5">
            <span className="size-3 shrink-0 rounded-full" style={{ background: t.color }} />
            {editing?.id === t._id ? (
              <>
                <input
                  autoFocus
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  onKeyDown={(e) => { if (e.key === 'Enter') rename(); if (e.key === 'Escape') setEditing(null); }}
                  className="flex-1 rounded bg-[#1f1f1f] px-2 py-1 text-sm outline-none ring-1 ring-white"
                  aria-label="Tag name"
                />
                <button onClick={rename} aria-label="Save" className="p-1 text-brand"><Check className="size-4" /></button>
                <button onClick={() => setEditing(null)} aria-label="Cancel" className="p-1 text-muted"><X className="size-4" /></button>
              </>
            ) : (
              <>
                <span className="flex-1 truncate text-sm font-medium">#{t.name}</span>
                <span className="text-xs text-faint">{plural(t.playlistCount, 'playlist')}</span>
                <button onClick={() => setEditing({ id: t._id, name: t.name })} aria-label={`Rename ${t.name}`} className="p-1 text-muted opacity-0 hover:text-white group-hover:opacity-100 max-md:opacity-100"><Pencil className="size-4" /></button>
                <button onClick={() => remove(t)} aria-label={`Delete ${t.name}`} className="p-1 text-muted opacity-0 hover:text-danger group-hover:opacity-100 max-md:opacity-100"><Trash2 className="size-4" /></button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
