import { useState } from 'react'
import type { Scene } from '../types/callSheet'
import { parseSceneList } from '../utils/callSheet'

type SceneImporterProps = {
  onImport: (scenes: Omit<Scene, 'id'>[]) => void
}

function SceneImporter({ onImport }: SceneImporterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  const importScenes = () => {
    const result = parseSceneList(text)

    if (result.scenes.length === 0) {
      setHasError(true)
      setMessage('No scenes found. Use one scene per line with a number and time.')
      return
    }

    onImport(result.scenes)
    setText('')
    setHasError(false)
    setMessage(
      `${result.scenes.length} ${result.scenes.length === 1 ? 'scene' : 'scenes'} imported${
        result.skipped > 0 ? ` · ${result.skipped} skipped` : ''
      }`,
    )
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold tracking-widest text-muted-foreground">
            SMART IMPORT
          </p>
          <h2 className="mt-2 text-base font-semibold">Paste a scene list</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Parse several scene lines at once.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
          className="min-h-10 shrink-0 rounded-lg border border-border bg-background px-3 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {isOpen ? 'Close import' : 'Import scenes'}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 border-t border-border pt-5">
          <label className="text-sm font-medium" htmlFor="scene-list-import">
            Scene list
          </label>
          <textarea
            id="scene-list-import"
            rows={5}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-describedby="scene-list-hint scene-import-message"
            placeholder={'12 | Arrival at the station | 07:30\n14 - Platform conversation - 09:00'}
            className="mt-1.5 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-6 text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <p id="scene-list-hint" className="mt-1.5 text-xs text-muted-foreground">
            One scene per line: scene number, description, and 24-hour time.
          </p>
          <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p
              id="scene-import-message"
              className={`text-sm ${hasError ? 'text-destructive' : 'text-muted-foreground'}`}
              role="status"
            >
              {message}
            </p>
            <button
              type="button"
              onClick={importScenes}
              disabled={!text.trim()}
              className="min-h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              Add parsed scenes
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default SceneImporter
