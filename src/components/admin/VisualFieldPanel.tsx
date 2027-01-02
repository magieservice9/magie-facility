'use client'
import { useAdminText } from "@/components/admin/useAdminText";

import { useEffect, useRef } from 'react'
import {
  RenderFields,
  useConfig,
  useDocumentInfo,
  useField,
} from '@payloadcms/ui'
import { RenderLexical } from '@payloadcms/richtext-lexical/client'
import type { ClientField, CollectionSlug } from 'payload'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { getFieldPaths } from 'payload/shared'

type LocatedField = {
  field: ClientField
  schemaPath: string
  parentSchemaPath: string
  parentPath: string
  parentIndexPath: string
}
function findField(
  fields: ClientField[],
  target: string,
  parentSchemaPath: string,
  parentPath = '',
  parentIndexPath = '',
): LocatedField | undefined {
  for (const [index, field] of fields.entries()) {
    const { path, schemaPath, indexPath } = getFieldPaths({
      field,
      index,
      parentPath,
      parentSchemaPath,
      parentIndexPath,
    })
    if ('name' in field && path === target)
      return {
        field,
        schemaPath,
        parentSchemaPath,
        parentPath,
        parentIndexPath,
      }
    if (field.type === 'array' && target.startsWith(`${path}.`)) {
      const row = target.slice(path.length + 1).split('.')[0]
      if (/^(0|[1-9]\d*)$/.test(row)) {
        const found = findField(
          field.fields,
          target,
          schemaPath,
          `${path}.${row}`,
        )
        if (found) return found
      }
    } else if ('fields' in field) {
      const found = findField(field.fields, target, schemaPath, path, indexPath)
      if (found) return found
    }
    if (field.type === 'tabs') {
      const tabs = field.tabs.map((tab) => ({
        ...tab,
        type: 'tab' as const,
      })) as unknown as ClientField[]
      const found = findField(tabs, target, schemaPath, path, indexPath)
      if (found) return found
    }
  }
}
function FormattedField({
  schemaPath,
  path,
}: {
  schemaPath: string
  path: string
}) {
  const { value, setValue } = useField<DefaultTypedEditorState | undefined>({
    path,
  })
  return (
    <RenderLexical
      name={path.split('.').at(-1)}
      path={path}
      label={false}
      schemaPath={`collection.${schemaPath}`}
      value={value}
      setValue={setValue}
    />
  )
}
export default function VisualFieldPanel({
  collection,
  path,
  onClose,
  readOnly,
  sections,
}: {
  collection: CollectionSlug
  path: string
  onClose: () => void
  readOnly?: boolean
  sections?: { title: string; tabs: readonly string[]; fields?: readonly string[] }
}) {
  const tAdmin = useAdminText()
  const { getEntityConfig } = useConfig()
  const { docPermissions } = useDocumentInfo()
  const located = findField(
    getEntityConfig({ collectionSlug: collection }).fields,
    path,
    collection,
  )
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    close.current?.focus()
  }, [path])
  if (!located) return null
  const { field, parentPath, parentSchemaPath, parentIndexPath, schemaPath } =
    located
  // Identify tabs by the stable Spanish label, independently of the UI language.
  const sourceLabel = (label: unknown) => {
    if (typeof label === 'string') return label
    if (label && typeof label === 'object' && 'es' in label && typeof label.es === 'string') return label.es
    return ''
  }
  const sectionTabs = sections && field.type === 'group'
    ? field.fields.flatMap((child) => child.type === 'tabs'
      ? child.tabs.filter((tab) => sections.tabs.includes(sourceLabel(tab.label)))
      : [])
    : []
  return (
    <section
      className={sections
        ? 'why-visual-image-panel record-field-panel record-field-panel--sections'
        : 'why-visual-image-panel record-field-panel'}
      aria-label={sections ? tAdmin(sections.title) : tAdmin("Editar contenido seleccionado")}
    >
      <div>
        <h3>
          {sections ? tAdmin(sections.title) : ('label' in field && sourceLabel(field.label)
            ? tAdmin(sourceLabel(field.label))
            : tAdmin("Editar contenido"))}
        </h3>
        <button ref={close} type="button" onClick={onClose}> {tAdmin("Volver a la vista")} </button>
      </div>
      <p> {tAdmin("Guarda un borrador o publica para conservar los cambios.")} {path.startsWith('home.') && tAdmin("Al añadir, quitar u ordenar tarjetas de Inicio, guarda y vuelve a abrir la página para actualizar su estructura.")}
      </p>
      <div className={sections ? 'record-field-panel__fields' : undefined} inert={readOnly || undefined}>
        {sectionTabs.length ? sectionTabs.map((tab) => (
          <section className="record-field-panel__section" key={sourceLabel(tab.label)}>
            {sourceLabel(tab.label) !== sections?.title && <h4>{tAdmin(sourceLabel(tab.label))}</h4>}
            <RenderFields
              fields={sections?.fields ? tab.fields.filter(child => 'name' in child && sections.fields!.includes(child.name)) : tab.fields}
              parentIndexPath=""
              parentPath={path}
              parentSchemaPath={schemaPath}
              permissions={docPermissions?.fields ?? true}
              readOnly={readOnly}
              forceRender
            />
          </section>
        )) : field.type === 'richText' ? (
          <FormattedField key={path} schemaPath={schemaPath} path={path} />
        ) : (
          <RenderFields
            key={path}
            fields={[field]}
            parentIndexPath={parentIndexPath}
            parentPath={parentPath}
            parentSchemaPath={parentSchemaPath}
            permissions={docPermissions?.fields ?? true}
            readOnly={readOnly}
            forceRender
          />
        )}
      </div>
    </section>
  )
}
