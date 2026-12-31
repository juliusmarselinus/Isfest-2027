'use client';

import React from 'react';
import { MessageSquareText } from 'lucide-react';
import { getInputClass, OprecFormValues, SUMBER_INFO_OPTIONS } from './types';
import { Field } from './FormField';
import CustomSelect from './CustomSelect';

interface Step3MotivationProps {
  values: OprecFormValues;
  errorField?: string | null;
  onChange: <K extends keyof OprecFormValues>(key: K, value: OprecFormValues[K]) => void;
}

export default function Step3Motivation({ values, errorField, onChange }: Step3MotivationProps) {
  const sumberOptions = SUMBER_INFO_OPTIONS.map((opt) => ({
    value: opt,
    label: opt,
  }));

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3 border-b border-[#fde047]/25 pb-3">
        <div className="w-9 h-9 rounded-xl bg-[#164e2d]/60 border border-[#fde047]/45 flex items-center justify-center backdrop-blur-sm">
          <MessageSquareText className="w-4 h-4 text-[#fde047]" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#fde047] tracking-wide drop-shadow">
            Step 3 · Profil &amp; Pengalaman
          </h2>
          <p className="text-xs text-[#e0eee2]">
            Ceritakan kelebihan, kekurangan, serta pengalamanmu sebelum bergabung di ISFEST 2027
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Kelebihan Diri" name="kelebihan" error={errorField === 'kelebihan'} required>
          <textarea
            rows={3}
            value={values.kelebihan}
            onChange={(e) => onChange('kelebihan', e.target.value)}
            placeholder="Sebutkan kelebihan yang dapat membantu kinerja tim..."
            className={getInputClass(errorField === 'kelebihan')}
          />
        </Field>

        <Field label="Kekurangan Diri" name="kekurangan" error={errorField === 'kekurangan'} required>
          <textarea
            rows={3}
            value={values.kekurangan}
            onChange={(e) => onChange('kekurangan', e.target.value)}
            placeholder="Sebutkan kekuranganmu dan cara mengatasinya..."
            className={getInputClass(errorField === 'kekurangan')}
          />
        </Field>
      </div>

      <Field
        label="Pengalaman Organisasi / Kepanitiaan"
        name="pengalaman_organisasi"
        error={errorField === 'pengalaman_organisasi'}
        required
      >
        <textarea
          rows={3}
          value={values.pengalaman_organisasi}
          onChange={(e) => onChange('pengalaman_organisasi', e.target.value)}
          placeholder="Tuliskan pengalaman organisasi atau kepanitiaan sebelumnya (tulis '-' jika belum ada)"
          className={getInputClass(errorField === 'pengalaman_organisasi')}
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tahu ISFEST 2027 dari mana?" name="tahu_isfest" error={errorField === 'tahu_isfest'} required>
          <CustomSelect
            value={values.tahu_isfest}
            placeholder="Pilih Sumber Informasi"
            options={sumberOptions}
            hasError={errorField === 'tahu_isfest'}
            onChange={(val) => onChange('tahu_isfest', val)}
          />
        </Field>

        <Field
          label="Alasan Ingin Masuk ISFEST 2027"
          name="alasan_masuk_isfest"
          error={errorField === 'alasan_masuk_isfest'}
          required
        >
          <textarea
            rows={3}
            value={values.alasan_masuk_isfest}
            onChange={(e) => onChange('alasan_masuk_isfest', e.target.value)}
            placeholder="Apa motivasi utamamu mendaftar menjadi panitia ISFEST 2027?"
            className={getInputClass(errorField === 'alasan_masuk_isfest')}
          />
        </Field>
      </div>
    </section>
  );
}
