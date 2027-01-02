'use client'
import { useLocale, useTranslation } from '@payloadcms/ui'
import { useAdminText } from "@/components/admin/useAdminText";
import { defaultLocale } from "@/i18n/config";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useDocumentInfo, useDocumentTitle, useFormModified } from '@payloadcms/ui'
import { ChevronDown, Maximize2, Minimize2, Monitor, Settings2, Smartphone } from 'lucide-react'

type WorkspaceProps = {
  visual: boolean
  onVisualChange: (value: boolean) => void
  mobile: boolean
  onMobileChange: (value: boolean) => void
  editable: boolean
  onEditableChange: (value: boolean) => void
  settings?: ReactNode
  children: ReactNode
}

export default function VisualEditorWorkspace({
  visual,
  onVisualChange,
  mobile,
  onMobileChange,
  editable,
  onEditableChange,
  settings,
  children,
}: WorkspaceProps) {
  const tAdmin = useAdminText()
  const { i18n } = useTranslation()
  const { id, collectionSlug, data, versionCount } = useDocumentInfo()
  const { title } = useDocumentTitle()
  const locale = useLocale()?.code || defaultLocale
  const modified = useFormModified()
  const [expanded, setExpanded] = useState(false)
  const [moreOptions, setMoreOptions] = useState(false)
  const [controlsHost, setControlsHost] = useState<Element | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const settingsMenu = useRef<HTMLDetailsElement>(null)

  const toggleExpanded = () => {
    setMoreOptions(false)
    if (!expanded) {
      root.current?.querySelector('iframe')?.contentWindow?.scrollTo({ top: 0, behavior: 'instant' })
    }
    setExpanded(!expanded)
  }

  // Add supplementary information beside Payload's original status and save controls.
  // The native buttons keep their permissions, validation and publishing behavior.
  useLayoutEffect(() => {
    const editor = root.current
    const collection = editor?.closest('.collection-edit')
    setControlsHost(collection?.querySelector('.doc-controls__content') || null)
    if (!editor || !visual) return
    const viewport = window.visualViewport
    const resizeCanvas = () => {
      const canvas = editor.querySelector('.why-visual-canvas')
      if (!canvas) return
      const viewportBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
      const height = Math.max(
        expanded ? 220 : 320,
        viewportBottom - Math.max(viewport?.offsetTop ?? 0, canvas.getBoundingClientRect().top) - 16,
      )
      editor.style.setProperty('--visual-canvas-height', `${Math.round(height)}px`)
    }
    if (expanded) collection?.scrollTo({ top: 0 })
    resizeCanvas()
    const observer = new ResizeObserver(resizeCanvas)
    observer.observe(editor)
    window.addEventListener('resize', resizeCanvas)
    viewport?.addEventListener('resize', resizeCanvas)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resizeCanvas)
      viewport?.removeEventListener('resize', resizeCanvas)
    }
  }, [visual, expanded])

  useEffect(() => {
    const closeMenus = (event: Event) => {
      const target = event.target
      if (!(target instanceof Node)) return
      const menu = settingsMenu.current
      if (menu && !menu.contains(target)) menu.open = false
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const openMenu = settingsMenu.current
      if (openMenu?.open) {
        openMenu.open = false
        openMenu.querySelector('summary')?.focus()
      } else if (expanded) {
        setExpanded(false)
        expandButton.current?.focus()
      }
    }
    const frame = root.current?.querySelector('iframe')
    const closeFrameMenus = () => {
      if (settingsMenu.current) settingsMenu.current.open = false
    }
    const bindFrame = () => {
      frame?.contentWindow?.addEventListener('keydown', closeOnEscape)
      frame?.contentWindow?.addEventListener('pointerdown', closeFrameMenus)
    }
    bindFrame()
    frame?.addEventListener('load', bindFrame)
    document.addEventListener('pointerdown', closeMenus)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      frame?.contentWindow?.removeEventListener('keydown', closeOnEscape)
      frame?.contentWindow?.removeEventListener('pointerdown', closeFrameMenus)
      frame?.removeEventListener('load', bindFrame)
      document.removeEventListener('pointerdown', closeMenus)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [expanded, visual])

  const date = (value: unknown) => {
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return tAdmin("Sin información")
    return new Intl.DateTimeFormat(
      i18n.language,
      { dateStyle: 'medium', timeStyle: 'short' },
    ).format(new Date(value))
  }

  return (
    <div ref={root} className="why-visual-editor" data-active={visual} data-expanded={expanded}>
      {controlsHost &&
        createPortal(
          <div className="visual-document-info">
            <span className="visual-document-name" title={title}>
              {title}
            </span>
            <span className="visual-document-date"> {tAdmin("Modificado:")} {date(data?.updatedAt)}
            </span>
            <span className="visual-document-date">{tAdmin("Creado:")} {date(data?.createdAt)}</span>
            <Link className="visual-document-versions" href={`/gestion-magie/collections/${collectionSlug}/${id}/versions`}> {tAdmin("Versiones (")}{versionCount})
            </Link>
          </div>,
          controlsHost,
        )}
      <h1 className="visual-workspace-title">{title}</h1>
      <div className="why-visual-toolbar">
        <div className="why-visual-status">
          <strong>{visual ? tAdmin("Edición visual") : tAdmin("Formulario completo")}</strong>
          <span>
            {locale.toUpperCase()} · {modified ? tAdmin("Cambios sin guardar") : tAdmin("Sin cambios pendientes")}
          </span>
        </div>
        <div className="why-visual-tools" data-more-options={moreOptions} aria-label={tAdmin("Opciones del editor visual")}>
          <button
            type="button"
            className="why-visual-form-toggle"
            onClick={() => {
              setExpanded(false)
              onVisualChange(!visual)
            }}
          >
            {visual ? tAdmin("Ver formulario completo") : tAdmin("Volver a edición visual")}
          </button>
          {visual && (
            <>
              <div className="why-visual-devices" role="group" aria-label={tAdmin("Tamaño de vista previa")}>
                <button type="button" aria-pressed={!mobile} onClick={() => onMobileChange(false)}>
                  <Monitor aria-hidden="true" size={16} /> {tAdmin("Escritorio")} </button>
                <button type="button" aria-pressed={mobile} onClick={() => onMobileChange(true)}>
                  <Smartphone aria-hidden="true" size={16} /> {tAdmin("Móvil")} </button>
              </div>
              <button
                type="button"
                className="why-visual-marks"
                aria-pressed={!editable}
                onClick={() => onEditableChange(!editable)}
              >
                {editable ? tAdmin("Ver sin marcas") : tAdmin("Activar edición")}
              </button>
              {settings && (
                <details ref={settingsMenu} className="why-visual-settings">
                  <summary>
                    <Settings2 aria-hidden="true" size={16} /> {tAdmin("Ajustes")} <ChevronDown aria-hidden="true" size={14} />
                  </summary>
                  <div
                    onClick={(event) => {
                      if ((event.target as Element).closest('button, a') && settingsMenu.current)
                        settingsMenu.current.open = false
                    }}
                  >
                    {settings}
                  </div>
                </details>
              )}
              {expanded && (
                <button
                  type="button"
                  className="why-visual-more"
                  aria-expanded={moreOptions}
                  onClick={() => setMoreOptions(!moreOptions)}
                > {tAdmin("Más opciones")} </button>
              )}
              <button
                ref={expandButton}
                type="button"
                className="why-visual-expand"
                aria-pressed={expanded}
                onClick={toggleExpanded}
              >
                {expanded ? (
                  <Minimize2 aria-hidden="true" size={16} />
                ) : (
                  <Maximize2 aria-hidden="true" size={16} />
                )}
                {expanded ? tAdmin("Reducir editor") : tAdmin("Ampliar editor")}
              </button>
            </>
          )}
        </div>
      </div>
      {visual && children}
    </div>
  )
}
