import { useEffect, useState } from 'react';
import { Folder, Sparkles } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field from '../ui/Field';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { folderApi } from '../../api/services';

const COLORS = ['#1ed760', '#509bf5', '#ff6437', '#e91e63', '#af2896', '#f59b23'];

// Create / edit a manual folder or a smart (tag-based) folder
export default function FolderFormModal({ open, onClose, folder, onSaved }) {
  const { tags, refreshFolders } = useLibrary();
  const toast = useToast();
  const editing = Boolean(folder);
  const [form, setForm] = useState({ name: '', isSmart: false, tagId: '', color: COLORS[0] });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm({
      name: folder?.name || '',
      isSmart: folder?.isSmart || false,
      tagId: folder?.rule?.tag?._id || '',
      color: folder?.color || COLORS[0],
    });
  }, [open, folder]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!form.name.trim()) v.name = 'Give your folder a name';
    else if (form.name.trim().length > 40) v.name = 'Name must be 40 characters or less';
    if (form.isSmart && !form.tagId) v.tagId = 'Pick the tag this smart folder should collect';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    try {
      const res = editing ? await folderApi.update(folder._id, form) : await folderApi.create(form);
      toast.success(res.message);
      await refreshFolders();
      onSaved?.(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit folder' : 'New folder'}>
      <form onSubmit={submit} noValidate className="space-y-5">
        {!editing && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { smart: false, icon: Folder, title: 'Folder', text: 'Move playlists in yourself' },
              { smart: true, icon: Sparkles, title: 'Smart folder', text: 'Fills itself using a tag' },
            ].map((o) => (
              <button
                type="button"
                key={o.title}
                onClick={() => set('isSmart', o.smart)}
                className={`rounded-lg p-4 text-left ring-1 transition ${form.isSmart === o.smart ? 'bg-white/10 ring-brand' : 'ring-white/10 hover:ring-white/30'}`}
              >
                <o.icon className={`size-5 ${form.isSmart === o.smart ? 'text-brand' : 'text-muted'}`} />
                <p className="mt-2 font-bold">{o.title}</p>
                <p className="text-xs text-muted">{o.text}</p>
              </button>
            ))}
          </div>
        )}

        <Field label="Name" name="folderName" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder={form.isSmart ? 'e.g. Chill Picks' : 'e.g. Study & Work'} autoFocus />

        {form.isSmart && (
          <div>
            <p className="mb-2 text-sm font-bold">Collect playlists tagged with</p>
            {tags.length === 0 ? (
              <p className="text-sm text-muted">Create a tag first (Smart Library → Manage tags).</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <button
                    type="button"
                    key={t._id}
                    onClick={() => set('tagId', t._id)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${form.tagId === t._id ? 'bg-white text-black' : 'bg-white/[0.07] hover:bg-white/[0.14]'}`}
                  >
                    <span className="size-2 rounded-full" style={{ background: t.color }} />#{t.name}
                  </button>
                ))}
              </div>
            )}
            {errors.tagId && <p className="mt-1.5 text-xs font-medium text-danger">{errors.tagId}</p>}
          </div>
        )}

        <div>
          <p className="mb-2 text-sm font-bold">Colour</p>
          <div className="flex gap-2">
            {COLORS.map((c) => (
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

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="white" loading={saving}>{editing ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}
