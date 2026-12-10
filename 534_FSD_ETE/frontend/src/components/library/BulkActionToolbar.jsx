import { useState } from 'react';
import { FolderInput, Tag, Pin, EyeOff, Trash2, X, FolderMinus, PinOff, Eye, Minus } from 'lucide-react';
import Dropdown, { MenuItem, MenuLabel, MenuDivider } from '../ui/Dropdown';
import ConfirmDialog from '../ui/ConfirmDialog';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { playlistApi } from '../../api/services';

function ToolButton({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 flex-col items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${danger ? 'text-danger hover:bg-danger/10' : 'text-white hover:bg-white/10'}`}
    >
      <Icon className="size-4" /> {label}
    </button>
  );
}

// Floating toolbar for multi-select bulk actions (Smart Library enhancement).
// One API call (PATCH /playlists/bulk) updates every selected playlist.
export default function BulkActionToolbar({ selected, onClear, onDone }) {
  const { folders, tags } = useLibrary();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const n = selected.length;

  const run = async (action, extra = {}) => {
    setBusy(true);
    try {
      const res = await playlistApi.bulk({ ids: selected, action, ...extra });
      toast.success(res.message);
      onDone(action);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };

  if (!n) return null;
  const manual = folders.filter((f) => !f.isSmart);

  return (
    <>
      <div className="fixed inset-x-2 bottom-[8.5rem] z-40 flex justify-center md:bottom-24">
        <div className={`flex max-w-full animate-slide-up items-center gap-1 overflow-x-auto rounded-2xl bg-[#2a2a2a] p-1.5 shadow-2xl shadow-black/70 ring-1 ring-white/10 scrollbar-none ${busy ? 'pointer-events-none opacity-70' : ''}`}>
          <div className="flex shrink-0 items-center gap-2 pl-2 pr-1">
            <span className="flex size-7 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-black">{n}</span>
            <span className="hidden text-sm font-semibold sm:inline">selected</span>
          </div>
          <div className="mx-1 h-6 w-px shrink-0 bg-white/10" />

          <Dropdown width="w-56" trigger={({ toggle }) => <ToolButton icon={FolderInput} label="Move" onClick={toggle} />}>
            {({ close }) => (
              <>
                <MenuLabel>Move to folder</MenuLabel>
                {manual.length === 0 && <p className="px-3 py-2 text-sm text-muted">No folders yet</p>}
                {manual.map((f) => (
                  <MenuItem key={f._id} icon={FolderInput} onClick={() => { close(); run('move', { folderId: f._id }); }}>{f.name}</MenuItem>
                ))}
                <MenuDivider />
                <MenuItem icon={FolderMinus} onClick={() => { close(); run('move', { folderId: null }); }}>Remove from folder</MenuItem>
              </>
            )}
          </Dropdown>

          <Dropdown width="w-56" trigger={({ toggle }) => <ToolButton icon={Tag} label="Tag" onClick={toggle} />}>
            {({ close }) => (
              <>
                <MenuLabel>Add tag</MenuLabel>
                {tags.length === 0 && <p className="px-3 py-2 text-sm text-muted">No tags yet</p>}
                {tags.map((t) => (
                  <MenuItem key={t._id} icon={Tag} onClick={() => { close(); run('tag', { tagId: t._id }); }}>#{t.name}</MenuItem>
                ))}
                {tags.length > 0 && <MenuDivider />}
                {tags.length > 0 && <MenuLabel>Remove tag</MenuLabel>}
                {tags.map((t) => (
                  <MenuItem key={`rm-${t._id}`} icon={Minus} onClick={() => { close(); run('untag', { tagId: t._id }); }}>#{t.name}</MenuItem>
                ))}
              </>
            )}
          </Dropdown>

          <Dropdown width="w-48" trigger={({ toggle }) => <ToolButton icon={Pin} label="Pin" onClick={toggle} />}>
            {({ close }) => (
              <>
                <MenuItem icon={Pin} onClick={() => { close(); run('pin'); }}>Pin to top</MenuItem>
                <MenuItem icon={PinOff} onClick={() => { close(); run('unpin'); }}>Unpin</MenuItem>
              </>
            )}
          </Dropdown>

          <Dropdown width="w-64" trigger={({ toggle }) => <ToolButton icon={EyeOff} label="Taste" onClick={toggle} />}>
            {({ close }) => (
              <>
                <MenuItem icon={EyeOff} onClick={() => { close(); run('exclude'); }}>Exclude from taste profile</MenuItem>
                <MenuItem icon={Eye} onClick={() => { close(); run('include'); }}>Include in taste profile</MenuItem>
              </>
            )}
          </Dropdown>

          <ToolButton icon={Trash2} label="Delete" danger onClick={() => setConfirm(true)} />
          <div className="mx-1 h-6 w-px shrink-0 bg-white/10" />
          <button onClick={onClear} aria-label="Clear selection" className="shrink-0 rounded-full p-2 text-muted hover:bg-white/10 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => run('delete')}
        loading={busy}
        title={`Delete ${n} playlist${n > 1 ? 's' : ''}?`}
        message="This removes them from Your Library for good. Songs stay in the catalogue."
      />
    </>
  );
}
