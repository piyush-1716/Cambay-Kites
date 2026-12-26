/** Store settings edited in Admin → Settings: delivery charge, order minimum and contact details. */
import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchSettings, type ApiSettings } from "@/services/api";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_NUMBER } from "@/config";

// Shown until the saved settings load (or if they can't), so the site never shows blanks.
const FALLBACK: ApiSettings = {
  delivery_charge: 200,
  min_order_kites: 100,
  phone: CONTACT_PHONE,
  whatsapp: WHATSAPP_NUMBER,
  email: CONTACT_EMAIL,
  address: "Workshop: Chitari Bazaar, Khambhat, Anand District, Gujarat — 388620, India",
};

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async (): Promise<ApiSettings> => {
    const { data } = await fetchSettings();
    if (!data) return FALLBACK;
    const saved = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== "" && v != null));
    return { ...FALLBACK, ...saved, delivery_charge: Number(saved.delivery_charge ?? FALLBACK.delivery_charge) };
  },
  staleTime: 60_000,
});

export function useSettings(): ApiSettings {
  return useQuery(settingsQuery).data ?? FALLBACK;
}
