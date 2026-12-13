import { useEffect, useRef, useState, type FormEvent } from 'react'
import CallSheetPreview from './components/CallSheetPreview'
import CastSection from './components/CastSection'
import SceneImporter from './components/SceneImporter'
import ScenesSection from './components/ScenesSection'
import ShootDetailsSection from './components/ShootDetailsSection'
import type {
  CallSheetDraft,
  CastMember,
  FormErrors,
  Scene,
  ShootDetails,
} from './types/callSheet'
import {
  createShareUrl,
  loadCallSheet,
  loadSharedCallSheet,
  saveCallSheet,
} from './utils/callSheet'

const emptyDraft: CallSheetDraft = {
  shoot: { date: '', location: '', generalCallTime: '' },
  scenes: [],
  cast: [],
}

const createId = () => crypto.randomUUID()

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Copy failed')
}

function App() {
  const [initialState] = useState(() => {
    const sharedDraft = loadSharedCallSheet()
    return {
      draft: sharedDraft ?? loadCallSheet() ?? emptyDraft,
      isSharedView: Boolean(sharedDraft),
    }
  })
  const [draft, setDraft] = useState<CallSheetDraft>(initialState.draft)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const clearConfirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!initialState.isSharedView) saveCallSheet(draft)
  }, [draft, initialState.isSharedView])

  useEffect(() => {
    if (!initialState.isSharedView && window.location.hash) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      )
    }
  }, [initialState.isSharedView])

  useEffect(() => {
    if (showClearConfirm) clearConfirmRef.current?.focus()
  }, [showClearConfirm])

  if (initialState.isSharedView) {
    return (
      <div className="app-shell min-h-screen bg-background text-foreground">
        <header className="app-header border-b border-border bg-card/80">
          <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-4 sm:px-6">
            <span className="text-base font-bold tracking-tight">ShootSheet</span>
            <span className="font-mono text-xs text-muted-foreground">VIEW ONLY</span>
          </div>
        </header>
        <main className="app-main mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12">
          <CallSheetPreview
            draft={draft}
            canShare={false}
            shareMessage=""
            onCopyLink={() => undefined}
            readOnly
          />
        </main>
      </div>
    )
  }

  const hasContent =
    Boolean(
      draft.shoot.date ||
        draft.shoot.location ||
        draft.shoot.generalCallTime,
    ) ||
    draft.scenes.length > 0 ||
    draft.cast.length > 0

  const updateShootDetails = (field: keyof ShootDetails, value: string) => {
    setShareMessage('')
    setDraft((current) => ({
      ...current,
      shoot: { ...current.shoot, [field]: value },
    }))
  }

  const addScene = () => {
    setShareMessage('')
    const scene: Scene = {
      id: createId(),
      number: '',
      description: '',
      time: '',
    }
    setDraft((current) => ({ ...current, scenes: [...current.scenes, scene] }))
    setErrors((current) => {
      const next = { ...current }
      delete next.scenes
      return next
    })
  }

  const updateScene = (
    id: string,
    field: keyof Omit<Scene, 'id'>,
    value: string,
  ) => {
    setShareMessage('')
    setDraft((current) => ({
      ...current,
      scenes: current.scenes.map((scene) =>
        scene.id === id ? { ...scene, [field]: value } : scene,
      ),
    }))
  }

  const removeScene = (id: string) => {
    setShareMessage('')
    setDraft((current) => ({
      ...current,
      scenes: current.scenes.filter((scene) => scene.id !== id),
    }))
  }

  const importScenes = (scenes: Omit<Scene, 'id'>[]) => {
    setShareMessage('')
    const importedScenes = scenes.map((scene) => ({ ...scene, id: createId() }))
    setDraft((current) => ({
      ...current,
      scenes: [...current.scenes, ...importedScenes],
    }))
    setErrors((current) => {
      const next = { ...current }
      delete next.scenes
      return next
    })
  }

  const addCastMember = () => {
    setShareMessage('')
    const member: CastMember = {
      id: createId(),
      name: '',
      character: '',
      callTime: '',
    }
    setDraft((current) => ({ ...current, cast: [...current.cast, member] }))
    setErrors((current) => {
      const next = { ...current }
      delete next.cast
      return next
    })
  }

  const updateCastMember = (
    id: string,
    field: keyof Omit<CastMember, 'id'>,
    value: string,
  ) => {
    setShareMessage('')
    setDraft((current) => ({
      ...current,
      cast: current.cast.map((member) =>
        member.id === id ? { ...member, [field]: value } : member,
      ),
    }))
  }

  const removeCastMember = (id: string) => {
    setShareMessage('')
    setDraft((current) => ({
      ...current,
      cast: current.cast.filter((member) => member.id !== id),
    }))
  }

  const validateDraft = () => {
    const nextErrors: FormErrors = {}

    if (!draft.shoot.date) nextErrors.date = 'Choose a shoot date.'
    if (!draft.shoot.generalCallTime) {
      nextErrors.generalCallTime = 'Choose a general call time.'
    }
    if (!draft.shoot.location.trim()) {
      nextErrors.location = 'Enter the shoot location.'
    }

    if (draft.scenes.length === 0) nextErrors.scenes = 'Add at least one scene.'
    draft.scenes.forEach((scene) => {
      if (!scene.number.trim()) {
        nextErrors[`scene-${scene.id}-number`] = 'Enter a scene number.'
      }
      if (!scene.description.trim()) {
        nextErrors[`scene-${scene.id}-description`] = 'Add a short description.'
      }
      if (!scene.time) nextErrors[`scene-${scene.id}-time`] = 'Choose a scene time.'
    })

    if (draft.cast.length === 0) nextErrors.cast = 'Add at least one cast member.'
    draft.cast.forEach((member) => {
      if (!member.name.trim()) {
        nextErrors[`cast-${member.id}-name`] = 'Enter the cast member’s name.'
      }
      if (!member.character.trim()) {
        nextErrors[`cast-${member.id}-character`] = 'Enter the character name.'
      }
      if (!member.callTime) {
        nextErrors[`cast-${member.id}-callTime`] = 'Choose a call time.'
      }
    })

    return nextErrors
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateDraft()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(
            '[aria-invalid="true"], [data-invalid="true"]',
          )
          ?.focus()
      })
      return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('call-sheet-preview')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const clearDraft = () => {
    setShareMessage('')
    setDraft(emptyDraft)
    setErrors({})
    setShowClearConfirm(false)
  }

  const copyShareLink = async () => {
    try {
      await copyText(createShareUrl(draft))
      setShareMessage('Link copied')
    } catch {
      setShareMessage('Could not copy link')
    }
  }

  return (
    <div className="app-shell min-h-screen bg-background text-foreground">
      <header className="app-header border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#main-content"
            className="rounded-md text-base font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            ShootSheet
          </a>
          <p className="font-mono text-xs text-muted-foreground">SAVED LOCALLY</p>
        </div>
      </header>

      <main
        id="main-content"
        className="app-main mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="page-intro mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 font-mono text-xs font-semibold tracking-widest text-muted-foreground">
              NEW CALL SHEET
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Plan the shoot day.
            </h1>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Add shoot details, scenes, and cast calls. The preview updates as
              you type.
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <a
              href="#call-sheet-preview"
              className="min-h-10 flex-1 rounded-lg border border-border bg-card px-3 py-2 text-center text-sm font-semibold lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              View preview
            </a>
            <button
              type="button"
              disabled={!hasContent}
              onClick={() => setShowClearConfirm(true)}
              className="min-h-10 flex-1 rounded-lg px-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              Clear sheet
            </button>
          </div>
        </div>

        {showClearConfirm && (
          <div
            className="clear-confirm mb-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-4 sm:flex-row sm:items-center"
            role="alert"
          >
            <div>
              <p className="text-sm font-semibold">Clear this call sheet?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                This removes all saved shoot information from this browser.
              </p>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="min-h-10 flex-1 rounded-lg border border-border bg-card px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
              >
                Cancel
              </button>
              <button
                ref={clearConfirmRef}
                type="button"
                onClick={clearDraft}
                className="min-h-10 flex-1 rounded-lg bg-destructive px-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 sm:flex-none"
              >
                Yes, clear it
              </button>
            </div>
          </div>
        )}

        <div className="app-layout grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(22rem,0.65fr)]">
          <form
            id="editor"
            className="editor-panel scroll-mt-6 space-y-6"
            onSubmit={handleSubmit}
            noValidate
          >
            <ShootDetailsSection
              details={draft.shoot}
              errors={errors}
              onChange={updateShootDetails}
            />
            <SceneImporter onImport={importScenes} />
            <ScenesSection
              scenes={draft.scenes}
              errors={errors}
              onAdd={addScene}
              onChange={updateScene}
              onRemove={removeScene}
            />
            <CastSection
              cast={draft.cast}
              errors={errors}
              onAdd={addCastMember}
              onChange={updateCastMember}
              onRemove={removeCastMember}
            />
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="text-sm font-semibold">Ready to review?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Required fields are marked with an asterisk.
                </p>
              </div>
              <button
                type="submit"
                className="min-h-11 w-full rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
              >
                Review call sheet
              </button>
            </div>
          </form>

          <CallSheetPreview
            draft={draft}
            canShare={hasContent}
            shareMessage={shareMessage}
            onCopyLink={copyShareLink}
          />
        </div>
      </main>
    </div>
  )
}

export default App
