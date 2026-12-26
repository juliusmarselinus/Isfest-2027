'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { Division, getInputClass, isPortfolioDivision, OprecFormValues } from './types';
import { Field } from './FormField';
import CustomSelect from './CustomSelect';

interface Step2DivisionsProps {
  values: OprecFormValues;
  divisions: Division[];
  errorField?: string | null;
  onChange: <K extends keyof OprecFormValues>(key: K, value: OprecFormValues[K]) => void;
}

export default function Step2Divisions({
  values,
  divisions,
  errorField,
  onChange,
}: Step2DivisionsProps) {
  const showPorto1 = isPortfolioDivision(values.divisi_1);
  const showPorto2 = isPortfolioDivision(values.divisi_2);

  const divisi1Options = divisions.map((d) => ({
    value: d.name,
    label: d.name,
    sublabel: d.fungsi,
  }));

  const divisi2Options = divisions.map((d) => ({
    value: d.name,
    label: d.name,
    sublabel: d.fungsi,
    disabled: Boolean(values.divisi_1) && d.name === values.divisi_1,
  }));

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3 border-b border-[#fde047]/25 pb-3">
        <div className="w-9 h-9 rounded-xl bg-[#164e2d]/60 border border-[#fde047]/45 flex items-center justify-center">
          <Layers className="w-4 h-4 text-[#fde047]" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#fde047] tracking-wide drop-shadow">
            Step 2 · Pilihan Divisi
          </h2>
          <p className="text-xs text-[#e0eee2]">
            Pilih 2 divisi berbeda. Divisi Visual (Trailprints) &amp; Dokumentasi (Telescopers) wajib melampirkan portofolio.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Divisi 1 */}
        <div className="rounded-xl border border-white/20 bg-black/20 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#fde047]">
              Pilihan Divisi 1 (Prioritas)
            </span>
          </div>

          <Field label="Pilih Divisi 1" name="divisi_1" error={errorField === 'divisi_1'} required>
            <CustomSelect
              value={values.divisi_1}
              placeholder="Pilih Divisi 1"
              options={divisi1Options}
              hasError={errorField === 'divisi_1'}
              onChange={(nextDiv) => {
                onChange('divisi_1', nextDiv);
                if (!isPortfolioDivision(nextDiv)) {
                  onChange('portofolio_1', '');
                }
              }}
            />
          </Field>

          <Field label="Alasan Memilih Divisi 1" name="alasan_divisi_1" error={errorField === 'alasan_divisi_1'} required>
            <textarea
              rows={3}
              value={values.alasan_divisi_1}
              onChange={(e) => onChange('alasan_divisi_1', e.target.value)}
              placeholder="Mengapa kamu tertarik bergabung di divisi ini?"
              className={getInputClass(errorField === 'alasan_divisi_1')}
            />
          </Field>

          <Field label="Pengetahuan tentang Divisi 1" name="pengetahuan_divisi_1" error={errorField === 'pengetahuan_divisi_1'} required>
            <textarea
              rows={3}
              value={values.pengetahuan_divisi_1}
              onChange={(e) => onChange('pengetahuan_divisi_1', e.target.value)}
              placeholder="Apa saja tugas atau jobdesc divisi ini yang kamu ketahui?"
              className={getInputClass(errorField === 'pengetahuan_divisi_1')}
            />
          </Field>

          {showPorto1 && (
            <Field label={`Link Portofolio ${values.divisi_1}`} name="portofolio_1" error={errorField === 'portofolio_1'} required>
              <input
                type="url"
                value={values.portofolio_1}
                onChange={(e) => onChange('portofolio_1', e.target.value)}
                placeholder="https://drive.google.com/... atau Behance/Instagram"
                className={getInputClass(errorField === 'portofolio_1')}
              />
            </Field>
          )}
        </div>

        {/* Divisi 2 */}
        <div className="rounded-xl border border-white/20 bg-black/20 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#f5b324]">
              Pilihan Divisi 2 (Alternatif)
            </span>
          </div>

          <Field label="Pilih Divisi 2" name="divisi_2" error={errorField === 'divisi_2'} required>
            <CustomSelect
              value={values.divisi_2}
              placeholder="Pilih Divisi 2"
              options={divisi2Options}
              hasError={errorField === 'divisi_2'}
              onChange={(nextDiv) => {
                onChange('divisi_2', nextDiv);
                if (!isPortfolioDivision(nextDiv)) {
                  onChange('portofolio_2', '');
                }
              }}
            />
          </Field>

          <Field label="Alasan Memilih Divisi 2" name="alasan_divisi_2" error={errorField === 'alasan_divisi_2'} required>
            <textarea
              rows={3}
              value={values.alasan_divisi_2}
              onChange={(e) => onChange('alasan_divisi_2', e.target.value)}
              placeholder="Mengapa kamu tertarik memilih divisi ini sebagai pilihan kedua?"
              className={getInputClass(errorField === 'alasan_divisi_2')}
            />
          </Field>

          <Field label="Pengetahuan tentang Divisi 2" name="pengetahuan_divisi_2" error={errorField === 'pengetahuan_divisi_2'} required>
            <textarea
              rows={3}
              value={values.pengetahuan_divisi_2}
              onChange={(e) => onChange('pengetahuan_divisi_2', e.target.value)}
              placeholder="Apa saja tugas atau jobdesc divisi ini yang kamu ketahui?"
              className={getInputClass(errorField === 'pengetahuan_divisi_2')}
            />
          </Field>

          {showPorto2 && (
            <Field label={`Link Portofolio ${values.divisi_2}`} name="portofolio_2" error={errorField === 'portofolio_2'} required>
              <input
                type="url"
                value={values.portofolio_2}
                onChange={(e) => onChange('portofolio_2', e.target.value)}
                placeholder="https://drive.google.com/... atau Behance/Instagram"
                className={getInputClass(errorField === 'portofolio_2')}
              />
            </Field>
          )}
        </div>
      </div>
    </section>
  );
}
