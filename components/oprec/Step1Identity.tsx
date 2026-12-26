'use client';

import React from 'react';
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
          <input
            type="text"
            value={values.nama_lengkap}
            onChange={(e) => onChange('nama_lengkap', e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className={getInputClass(errorField === 'nama_lengkap')}
          />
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
