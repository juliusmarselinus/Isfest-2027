export type RegistrationStep = 1 | 2 | 3 | 4 | 5;

export interface RegistrationMemberInput {
  name: string;
  email: string;
  phone: string;
  idNum: string;
  gameId: string;
  ktmFile?: File | null;
}

export const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg border border-black/40 border-b-white/5 bg-[#140E0A]/90 text-xs sm:text-sm text-[#F2E2BA] placeholder-[#8F7D6B] shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] focus:border-[#E5A93C] focus:outline-none transition-colors';
