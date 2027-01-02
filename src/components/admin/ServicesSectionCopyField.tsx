'use client'
import { useAdminText } from "@/components/admin/useAdminText";

import {useField} from '@payloadcms/ui'
import type {JSONFieldClientComponent} from 'payload'
import {cleanServicesSectionCopy, servicesSectionCopyLabels} from '@/lib/services-section-copy'
import '@/components/visual-editor/content-visual-frame.css'

const ServicesSectionCopyField: JSONFieldClientComponent = ({path, readOnly}) => {
  const tAdmin = useAdminText()
  const {value, setValue, disabled} = useField<unknown>({path})
  const copy = cleanServicesSectionCopy(value)

  return (
    <details className="home-content-fields">
      <summary>{tAdmin("Textos complementarios de Servicios")}</summary>
      {Object.entries(servicesSectionCopyLabels).map(([key, label]) => {
        const Control = key === 'heroDescription' ? 'textarea' : 'input'
        return (
          <label key={key}>
            {tAdmin(label)}
            <Control value={copy[key] ?? ''} readOnly={readOnly || disabled}
              onChange={event => setValue({...copy, [key]: event.target.value})} />
          </label>
        )
      })}
    </details>
  )
}

export default ServicesSectionCopyField
