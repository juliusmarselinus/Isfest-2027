import type { SupabaseClient } from '@supabase/supabase-js';

export type LombaKey = 'uiux' | 'data' | 'mlbb' | 'valo';

export interface CpItem {
  name: string;
  no_wa: string;
}

export interface RegistrationSettings {
  lombaOpen: Record<LombaKey, boolean>;
  contacts: [CpItem, CpItem, CpItem];
}

export const DEFAULT_REGISTRATION_SETTINGS: RegistrationSettings = {
  lombaOpen: {
    uiux: true,
    data: true,
    mlbb: true,
    valo: true,
  },
  contacts: [
    { name: '', no_wa: '' },
    { name: '', no_wa: '' },
    { name: '', no_wa: '' },
  ],
};

export function normalizeRegistrationSettings(raw: unknown): RegistrationSettings {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const openObj = (obj.lombaOpen && typeof obj.lombaOpen === 'object' ? obj.lombaOpen : {}) as Record<
    string,
    unknown
  >;
  const rawContacts = Array.isArray(obj.contacts) ? obj.contacts : [];

  const getCp = (idx: number): CpItem => {
    const item = rawContacts[idx];
    if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      return {
        name: typeof rec.name === 'string' ? rec.name.trim() : '',
        no_wa: typeof rec.no_wa === 'string' ? rec.no_wa.trim() : '',
      };
    }
    return { name: '', no_wa: '' };
  };

  return {
    lombaOpen: {
      uiux: typeof openObj.uiux === 'boolean' ? openObj.uiux : true,
      data: typeof openObj.data === 'boolean' ? openObj.data : true,
      mlbb: typeof openObj.mlbb === 'boolean' ? openObj.mlbb : true,
      valo: typeof openObj.valo === 'boolean' ? openObj.valo : true,
    },
    contacts: [getCp(0), getCp(1), getCp(2)],
  };
}

export async function fetchRegistrationSettings(admin: SupabaseClient): Promise<RegistrationSettings> {
  const { data } = await admin
    .from('site_settings')
    .select('value')
    .eq('key', 'lomba_registration_settings')
    .maybeSingle();

  return normalizeRegistrationSettings(data?.value);
}
