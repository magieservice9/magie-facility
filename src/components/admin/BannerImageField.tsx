"use client";
import { useAdminText } from "@/components/admin/useAdminText";

import { FieldPathContext, useFormFields } from "@payloadcms/ui";
import { VersionedImageField } from "./VersionedImageField";
import type {
  UIFieldClientComponent,
  UploadFieldClientComponent,
} from "payload";

// El dato sigue siendo pages.heroImage: solo cambia su ubicación en el formulario.
export const BannerImageField: UIFieldClientComponent = ({ readOnly }) => {
  const tAdmin = useAdminText()
  return (
    <FieldPathContext value="heroImage"><VersionedImageField
      path="heroImage"
      schemaPath="pages.heroImage"
      readOnly={readOnly}
      field={{
        name: "heroImage",
        type: "upload",
        relationTo: "media",
        label: tAdmin("Fotografía del banner"),
        admin: {
          sortOptions: "-updatedAt",
          description:
            tAdmin("Esta imagen se muestra únicamente en el banner de presentación. Si la quitas, se muestra el espacio Imagen pendiente."),
        },
      }}
    /></FieldPathContext>
  );
};

export const PageHeroImageField: UploadFieldClientComponent = (props) => {
  const tAdmin = useAdminText()
  const design = useFormFields(([fields]) => fields.pageDesign?.value);
  if (design === "why-choose-us") return null;
  const field = design === "home" ? { ...props.field, label: tAdmin("Imagen para compartir Inicio en redes sociales") } : design === "about" ? { ...props.field, label: tAdmin("Fotografía del banner") } : props.field;
  return <VersionedImageField {...props} field={field} />;
};
