import { useRef } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, Download, FileDown, FileUp, Plus, Redo2, Undo2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDate, t } from '@/lib/i18n';
import type { Draft } from '@/lib/storage/drafts';
import { Button } from '@/components/ui/Button';

interface ToolbarProps {
  draftName: string;
  currentDraftId: string;
  drafts: Draft[];
  lastSavedAt: number | null;
  canUndo: boolean;
  canRedo: boolean;
  onRename: (name: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onAddDevice: () => void;
  onExport: () => void;
  onOpenDraft: (id: string) => void;
  onNewDraft: () => void;
  onRefreshDrafts: () => void;
  onExportProject: () => void;
  onImportProject: (file: File) => void;
}

function Mark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="mark-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d8bff" />
          <stop offset="1" stopColor="#5a5cf0" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#mark-bg)" />
      <rect x="7.5" y="8" width="17" height="5" rx="2.5" fill="#ffffff" opacity="0.92" />
      <rect x="7.5" y="13.6" width="17" height="5" rx="2.5" fill="#ffffff" opacity="0.7" />
      <rect x="7.5" y="19.2" width="17" height="5" rx="2.5" fill="#ffffff" opacity="0.45" />
    </svg>
  );
}

export function Toolbar({
  draftName,
  currentDraftId,
  drafts,
  lastSavedAt,
  canUndo,
  canRedo,
  onRename,
  onUndo,
  onRedo,
  onAddDevice,
  onExport,
  onOpenDraft,
  onNewDraft,
  onRefreshDrafts,
  onExportProject,
  onImportProject,
}: ToolbarProps) {
  const importRef = useRef<HTMLInputElement>(null);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-ink-900 px-3">
      <div className="flex items-center gap-2.5 pr-1">
        <Mark />
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] font-semibold text-fg">{t('app.name')}</span>
          <span className="text-[10px] text-fg-dim">{t('app.tagline')}</span>
        </div>
      </div>

      <div className="mx-1 h-8 w-px bg-line" />

      <input
        value={draftName}
        onChange={(event) => onRename(event.target.value)}
        placeholder={t('drafts.untitled')}
        aria-label={t('drafts.title')}
        className="h-8 w-44 rounded-lg border border-transparent bg-transparent px-2 text-xs font-medium text-fg outline-none transition hover:border-line focus:border-accent/60 focus:bg-ink-850"
      />

      <DropdownMenu.Root onOpenChange={(open) => open && onRefreshDrafts()}>
        <DropdownMenu.Trigger asChild>
          <Button variant="ghost" size="sm">
            {t('toolbar.drafts')}
            <ChevronDown size={13} />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={8}
            className="z-[70] w-72 rounded-xl border border-line-strong bg-ink-800 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
          >
            <div className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-fg-dim">
              {t('drafts.title')}
            </div>
            {drafts.length === 0 && (
              <div className="px-2.5 py-2 text-xs text-fg-dim">{t('drafts.empty')}</div>
            )}
            {drafts.slice(0, 8).map((draft) => (
              <DropdownMenu.Item
                key={draft.id}
                onSelect={() => onOpenDraft(draft.id)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 outline-none',
                  'data-[highlighted]:bg-white/[0.06]',
                  draft.id === currentDraftId && 'bg-accent/10',
                )}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-xs text-fg">
                    {draft.name || t('drafts.untitled')}
                  </span>
                  <span className="text-[10px] text-fg-dim">{formatDate(draft.updatedAt)}</span>
                </span>
                {draft.id === currentDraftId && (
                  <Check size={13} className="shrink-0 text-accent-bright" />
                )}
              </DropdownMenu.Item>
            ))}
            <DropdownMenu.Separator className="my-1.5 h-px bg-line" />
            <DropdownMenu.Item
              onSelect={onNewDraft}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-fg outline-none data-[highlighted]:bg-white/[0.06]"
            >
              <Plus size={13} />
              {t('toolbar.newDraft')}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              onSelect={onExportProject}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-fg outline-none data-[highlighted]:bg-white/[0.06]"
            >
              <FileDown size={13} />
              {t('toolbar.exportProject')}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              onSelect={() => importRef.current?.click()}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-fg outline-none data-[highlighted]:bg-white/[0.06]"
            >
              <FileUp size={13} />
              {t('toolbar.importProject')}
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImportProject(file);
          event.target.value = '';
        }}
      />

      <div className="ml-2 flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={onUndo}
          disabled={!canUndo}
          title={t('toolbar.undo')}
        >
          <Undo2 size={15} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRedo}
          disabled={!canRedo}
          title={t('toolbar.redo')}
        >
          <Redo2 size={15} />
        </Button>
        <Button variant="subtle" size="sm" onClick={onAddDevice} className="ml-2">
          <Plus size={13} />
          {t('toolbar.addDevice')}
        </Button>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {lastSavedAt && (
          <span className="flex items-center gap-1 text-[11px] text-fg-dim">
            <Check size={12} className="text-emerald-400/80" />
            {t('common.saved')}
          </span>
        )}
        <Button variant="primary" size="md" onClick={onExport}>
          <Download size={14} />
          {t('toolbar.export')}
        </Button>
      </div>
    </header>
  );
}
