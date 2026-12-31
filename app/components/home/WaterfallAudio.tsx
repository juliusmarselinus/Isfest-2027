'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface WaterfallAudioProps {
  visible?: boolean;
}

/**
 * Procedural Web Audio API waterfall ambience:
 * Combines a deep low-pass rumble with a soft band-pass rushing water layer
 * and gentle LFO modulation—no external audio files required.
 * Only audible & visible while the user is in the waterfall hero zone.
 */
export default function WaterfallAudio({ visible = true }: WaterfallAudioProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const stopAudio = () => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.35);
      setTimeout(() => {
        if (ctxRef.current && ctxRef.current.state === 'running') {
          ctxRef.current.suspend();
        }
      }, 380);
    }
    setIsPlaying(false);
  };

  const startAudio = async () => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      // 4-second seamless pink-ish noise buffer
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14;
          b6 = white * 0.115926;
        }
        // Crossfade ends for seamless looping
        const fadeSamples = Math.floor(ctx.sampleRate * 0.15);
        for (let i = 0; i < fadeSamples; i++) {
          const t = i / fadeSamples;
          data[i] = data[i] * t + data[bufferSize - fadeSamples + i] * (1 - t);
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      // Layer 1: Deep waterfall rumble
      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowpass';
      lowFilter.frequency.value = 340;

      const lowGain = ctx.createGain();
      lowGain.gain.value = 0.9;

      // Layer 2: Soft rushing water & splash hiss
      const midFilter = ctx.createBiquadFilter();
      midFilter.type = 'bandpass';
      midFilter.frequency.value = 1050;
      midFilter.Q.value = 0.55;

      const midGain = ctx.createGain();
      midGain.gain.value = 0.55;

      // Gentle LFO breathing on midGain
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.18;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.07;
      lfo.connect(lfoGain);
      lfoGain.connect(midGain.gain);
      lfo.start();

      // Master gain
      const master = ctx.createGain();
      master.gain.value = 0;
      masterGainRef.current = master;

      source.connect(lowFilter);
      lowFilter.connect(lowGain);
      lowGain.connect(master);

      source.connect(midFilter);
      midFilter.connect(midGain);
      midGain.connect(master);

      master.connect(ctx.destination);
      source.start();
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.85, now + 0.9);
    }
    setIsPlaying(true);
  };

  // Automatically mute/unmute when scrolling out of or back into the waterfall zone
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(visible ? 0.85 : 0, now + 0.45);
  }, [visible, isPlaying]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => (isPlaying ? stopAudio() : startAudio())}
      aria-label={isPlaying ? 'Matikan suara air terjun' : 'Putar suara air terjun'}
      className={`fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full backdrop-blur-md border text-xs font-bold tracking-wider transition-all duration-300 shadow-xl ${
        visible ? 'opacity-100 translate-y-0 cursor-pointer pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
      } ${
        isPlaying
          ? 'bg-[#164e2d]/90 border-[#f5b324] text-[#fde047] shadow-[0_0_20px_rgba(245,179,36,0.3)]'
          : 'bg-[#081c12]/80 border-[#d49b28]/50 text-[#fef3c7] hover:border-[#f5b324] hover:bg-[#0e3320]/90'
      }`}
    >
      {isPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4 text-[#d49b28]" />}
      <span className="font-adventure text-[11px]">
        {isPlaying ? 'SUARA AIR TERJUN: ON' : 'SUARA AIR TERJUN'}
      </span>
    </button>
  );
}
