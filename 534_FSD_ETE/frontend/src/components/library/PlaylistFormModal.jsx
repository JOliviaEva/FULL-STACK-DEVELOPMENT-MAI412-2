import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Chip from '../ui/Chip';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { playlistApi } from '../../api/services';
import { validatePlaylist } from '../../lib/validate';

const SWATCHES = ['#509bf5', '#1ed760', '#ff6437', '#e91e63', '#af2896', '#7c5cff', '#f59b23', '#27856a', '#477d95', '#ba5d07'];

// Create / edit playlist form with client-side validation.
// Pass `playlist` to edit, leave it empty to create.
export default function PlaylistFormModal({ open, onClose, playlist, onSaved }) {
  const { tags, folders, refreshAll } = useLibrary();
  const toast = useToast();
  const editing = Boolean(playlist);
  const [form, setForm] = useState({ name: '', description: '', tags: [], folder: '', color: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm({
      name: playlist?.name || '',
      description: playlist?.description || '',
      tags: (playlist?.tags || []).map((t) => t._id || t),
      folder: playlist?.folder?._id || playlist?.folder || '',
      color: '',
    });
  }, [open, playlist]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const toggleTag = (id) => set('tags', form.tags.includes(id) ? form.tags.filter((t) => t !== id) : [...form.tags, id]);

  const submit = async (e) => {
    e.preventDefault();
    const v = validatePlaylist(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      const body = { name: form.name, description: form.description, tags: form.tags, folder: form.folder || null };
      if (form.color) body.color = form.color;
      const res = editing ? await playlistApi.update(playlist._id, body) : await playlistApi.create(body);
      toast.success(res.message);
      await refreshAll();
      onSaved?.(res.data);
      onClose();
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const manualFolders = folders.filter((f) => !f.isSmart);

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit details' : 'Create playlist'} subtitle={editing ? null : 'Organise it with tags and folders right away.'}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Name" name="name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="My playlist #1" maxLength={70} autoFocus />
        <Field
          as="textarea"
          label="Description"
          name="description"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          error={errors.description}
          placeholder="Add an optional description"
          hint={`${form.description.length}/300`}
        />

        {tags.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-bold">Tags</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <Chip key={t._id} type="button" dot={t.color} active={form.tags.includes(t._id)} onClick={() => toggleTag(t._id)}>
                  #{t.name}
                </Chip>
              ))}
            </div>
          </div>
        )}

        <div>
          <label htmlFor="folder" className="mb-2 block text-sm font-bold">Folder</label>
          <select
            id="folder"
            value={form.folder}
            onChange={(e) => set('folder', e.target.value)}
            className="w-full rounded-md bg-[#1f1f1f] px-3.5 py-3 text-sm outline-none ring-1 ring-white/15 focus:ring-2 focus:ring-white"
          >
            <option value="">No folder</option>
            {manualFolders.map((f) => (
              <option key={f._id} value={f._id}>{f.name}</option>
            ))}
          </select>
        </div>

        {editing && (
          <div>
            <p className="mb-2 text-sm font-bold">Cover colour</p>
            <div className="flex flex-wrap gap-2">
              {SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => set('color', c)}
                  aria-label={`Colour ${c}`}
                  className={`size-8 rounded-full ring-offset-2 ring-offset-[#282828] transition hover:scale-110 ${form.color === c ? 'ring-2 ring-white' : ''}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="white" loading={saving}>{editing ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
