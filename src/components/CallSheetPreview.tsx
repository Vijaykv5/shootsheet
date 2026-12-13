import type { CallSheetDraft } from '../types/callSheet'
import { formatShootDate, sortByTime } from '../utils/callSheet'

type CallSheetPreviewProps = {
  draft: CallSheetDraft
  canShare: boolean
  shareMessage: string
  onCopyLink: () => void
  readOnly?: boolean
}

function CallSheetPreview({
  draft,
  canShare,
  shareMessage,
  onCopyLink,
  readOnly = false,
}: CallSheetPreviewProps) {
  const scenes = sortByTime(draft.scenes, (scene) => scene.time)
  const cast = sortByTime(draft.cast, (member) => member.callTime)

  return (
    <aside
      id="call-sheet-preview"
      className="scroll-mt-6 lg:sticky lg:top-6 lg:self-start"
      aria-labelledby="call-sheet-heading"
    >
      <div className="preview-toolbar mb-3 flex items-center justify-between gap-3 px-1">
        <div>
        
         
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {!readOnly && (
            <button
              type="button"
              disabled={!canShare}
              onClick={onCopyLink}
              className="min-h-10 rounded-lg border border-border bg-card px-3 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Copy link
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Print / PDF
          </button>
        </div>
      </div>

      {!readOnly && (
        <p
          className="preview-toolbar mb-2 min-h-5 px-1 text-right text-xs text-muted-foreground"
          aria-live="polite"
        >
          {shareMessage}
        </p>
      )}

      <article className="call-sheet overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        <header className="border-b border-border bg-primary px-5 py-6 text-primary-foreground sm:px-6">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] opacity-75">
            CALL SHEET
          </p>
          <h2
            id="call-sheet-heading"
            className="mt-4 text-2xl font-semibold tracking-tight"
          >
            {formatShootDate(draft.shoot.date)}
          </h2>
          <p className="mt-2 text-sm leading-6 opacity-80">
            {draft.shoot.location.trim() || 'Location to be confirmed'}
          </p>
          <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-primary-foreground/20 pt-4">
            <span className="text-xs font-semibold tracking-wider opacity-75">
              GENERAL CALL
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums">
              {draft.shoot.generalCallTime || '--:--'}
            </span>
          </div>
        </header>

        <section className="px-5 py-6 sm:px-6" aria-labelledby="schedule-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h3 id="schedule-heading" className="text-sm font-semibold tracking-wide">
              Today’s schedule
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}
            </span>
          </div>
          {scenes.length === 0 ? (
            <div className="rounded-lg bg-muted px-4 py-5 text-center">
              <p className="text-sm font-medium">No scenes yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Scenes will appear here in time order.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-border">
              {scenes.map((scene) => (
                <li
                  key={scene.id}
                  className="grid grid-cols-[4.5rem_1fr] gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <time className="font-mono text-sm font-semibold tabular-nums">
                    {scene.time || '--:--'}
                  </time>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      Scene {scene.number || '—'}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {scene.description.trim() || 'Description to be added'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          className="border-t border-border px-5 py-6 sm:px-6"
          aria-labelledby="cast-calls-heading"
        >
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h3 id="cast-calls-heading" className="text-sm font-semibold tracking-wide">
              Cast calls
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              {cast.length} {cast.length === 1 ? 'person' : 'people'}
            </span>
          </div>
          {cast.length === 0 ? (
            <div className="rounded-lg bg-muted px-4 py-5 text-center">
              <p className="text-sm font-medium">No cast calls yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Cast calls will appear here in time order.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-border">
              {cast.map((member) => (
                <li
                  key={member.id}
                  className="grid grid-cols-[4.5rem_1fr] gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <time className="font-mono text-sm font-semibold tabular-nums">
                    {member.callTime || '--:--'}
                  </time>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {member.name.trim() || 'Name to be added'}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {member.character.trim() || 'Character to be added'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <footer className="border-t border-border bg-muted px-5 py-3 text-center sm:px-6">
          <p className="font-mono text-xs text-muted-foreground">SHOOTSHEET</p>
        </footer>
      </article>
    </aside>
  )
}

export default CallSheetPreview
