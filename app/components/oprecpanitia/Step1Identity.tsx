'use client';

import React from 'react';
import Image from 'next/image';
import { User } from 'lucide-react';
import { ANGKATAN_OPTIONS, getInputClass, OprecFormValues, PRODI_OPTIONS } from './types';
import { Field } from './FormField';
import CustomSelect from './CustomSelect';

interface Step1IdentityProps {
  values: OprecFormValues;
  errorField?: string | null;
  onChange: <K extends keyof OprecFormValues>(key: K, value: OprecFormValues[K]) => void;
}

export default function Step1Identity({ values, errorField, onChange }: Step1IdentityProps) {
  const angkatanOptions = ANGKATAN_OPTIONS.map((yr) => ({
    value: String(yr),
    label: String(yr),
  }));

  const prodiOptions = PRODI_OPTIONS.map((prodi) => ({
    value: prodi,
    label: prodi,
  }));

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3 border-b border-[#fde047]/25 pb-3">
        <div className="w-9 h-9 rounded-xl bg-[#164e2d]/60 border border-[#fde047]/45 flex items-center justify-center backdrop-blur-sm">
          <User className="w-4 h-4 text-[#fde047]" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#fde047] tracking-wide drop-shadow">
            Step 1 · Data Diri Calon Panitia
          </h2>
          <p className="text-xs text-[#e0eee2]">Isi identitas mahasiswa UMN kamu dengan benar</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Nama Lengkap" name="nama_lengkap" error={errorField === 'nama_lengkap'} required>
          <div className="relative">
            {values.nama_lengkap.trim().length > 0 && errorField !== 'nama_lengkap' && (
              <div className="pointer-events-none absolute -top-13 right-1.5 z-20 flex items-end gap-1.5 animate-in fade-in slide-in-from-bottom-1 duration-200">
                <div className="mb-2 rounded-xl rounded-br-sm bg-[#0b2618]/95 border border-[#fde047]/55 px-3 py-1.5 text-xs font-semibold text-[#fef3c7] shadow-lg whitespace-nowrap max-w-[220px] truncate">
                  Meow! Halo {values.nama_lengkap.trim().split(/\s+/)[0]}! 🐾
                </div>
                <Image
                  src="/assets/adventure/cat-mascot.webp"
                  alt="Kiko"
                  width={56}
                  height={56}
                  unoptimized
                  className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 object-contain animate-kiko-float drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]"
                />
              </div>
            )}
            <input
              type="text"
              value={values.nama_lengkap}
              onChange={(e) => onChange('nama_lengkap', e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className={getInputClass(errorField === 'nama_lengkap')}
            />
          </div>
        </Field>

        <Field label="NIM (Hanya Angka)" name="nim" error={errorField === 'nim'} required>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={values.nim}
            onChange={(e) => onChange('nim', e.target.value.replace(/\D/g, ''))}
            placeholder="Contoh: 00000081234"
            className={getInputClass(errorField === 'nim')}
          />
        </Field>

        <Field label="Email Student UMN" name="email_student" error={errorField === 'email_student'} required>
          <input
            type="email"
            value={values.email_student}
            onChange={(e) => onChange('email_student', e.target.value)}
            placeholder="nama@student.umn.ac.id"
            className={getInputClass(errorField === 'email_student')}
          />
        </Field>

        <Field label="Program Studi" name="program_studi" error={errorField === 'program_studi'} required>
          <CustomSelect
            value={values.program_studi}
            placeholder="Pilih Program Studi"
            options={prodiOptions}
            hasError={errorField === 'program_studi'}
            onChange={(val) => onChange('program_studi', val)}
          />
        </Field>

        <Field label="Angkatan" name="angkatan" error={errorField === 'angkatan'} required>
          <CustomSelect
            value={values.angkatan}
            placeholder="Pilih Tahun Angkatan"
            options={angkatanOptions}
            hasError={errorField === 'angkatan'}
            onChange={(val) => onChange('angkatan', val)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="ID LINE" name="line_id" error={errorField === 'line_id'} required>
            <input
              type="text"
              value={values.line_id}
              onChange={(e) => onChange('line_id', e.target.value)}
              placeholder="id_line"
              className={getInputClass(errorField === 'line_id')}
            />
          </Field>
          <Field label="Instagram" name="username_instagram" error={errorField === 'username_instagram'} required>
            <input
              type="text"
              value={values.username_instagram}
              onChange={(e) => onChange('username_instagram', e.target.value)}
              placeholder="@username"
              className={getInputClass(errorField === 'username_instagram')}
            />
          </Field>
        </div>
      </div>
    </section>
  );
}
