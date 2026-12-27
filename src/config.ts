// Set in .env / Vercel env vars; defaults live in vite.config.ts.
export const CONTACT_PHONE: string = import.meta.env.VITE_CONTACT_PHONE;
export const CONTACT_EMAIL: string = import.meta.env.VITE_CONTACT_EMAIL;
export const WHATSAPP_NUMBER: string = import.meta.env.VITE_WHATSAPP_NUMBER;

// Delivery promise: every page reads these, so change it here only.
export const SHIPS_IN = "3–7 working days";
export const TRANSIT_TIME = "2–3 days in Gujarat, 4–6 days elsewhere in India";
export const FESTIVAL_ORDER_BY = "at least 2 weeks before 14 January in Gujarat, 3 weeks elsewhere in India";
