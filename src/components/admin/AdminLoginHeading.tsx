import AdminLanguage from "./AdminLanguage";
import { adminText } from "@/i18n/admin";
import { cookies } from "next/headers";
import config from "@payload-config";
import { framedBrandUrl } from "@/lib/brand-media";
import { getPayload } from "payload";
import AdminPasswordVisibility from "./AdminPasswordVisibility";
import AdminLoginLockCountdown from "./AdminLoginLockCountdown";

export default async function AdminLoginHeading() {
  const language = (await cookies()).get("payload-lng")?.value;
  const tAdmin = (source: string) => adminText(source, language);
  const payload = await getPayload({ config });
  const { logo, tradeName } = await payload.findGlobal({
    slug: "company-settings",
    depth: 1,
    select: { logo: true, tradeName: true },
    overrideAccess: true,
  });
  const logoSrc = logo ? framedBrandUrl(logo, 320) : undefined;
  return (
    <>
      <AdminPasswordVisibility />
      <div className="magie-login-crest" data-company-logo={Boolean(logoSrc)}>
        <img src={logoSrc ?? "/images/magie-login-crest.webp"} alt={tradeName || "MAGIE Facility Service C&D"} width={320} height={320} />
      </div>
      <h1 className="magie-login-heading">{tAdmin("¡Bienvenido!")}</h1>
      <AdminLanguage />
      <AdminLoginLockCountdown />
    </>
  );
}
