"use client";

import { useCallback, useRef } from "react";

type Nada = "benar" | "salah" | "selesai" | "pilih";

function mainkanNada(konteks: AudioContext, nada: Nada) {
  const gain = konteks.createGain();
  gain.connect(konteks.destination);

  function beep(
    frekuensi: number,
    mulaiDetik: number,
    durasiDetik: number,
    volume = 0.3,
    tipe: OscillatorType = "sine",
  ) {
    const osc = konteks.createOscillator();
    osc.connect(gain);
    osc.type = tipe;
    osc.frequency.setValueAtTime(frekuensi, konteks.currentTime + mulaiDetik);
    gain.gain.setValueAtTime(volume, konteks.currentTime + mulaiDetik);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      konteks.currentTime + mulaiDetik + durasiDetik,
    );
    osc.start(konteks.currentTime + mulaiDetik);
    osc.stop(konteks.currentTime + mulaiDetik + durasiDetik);
  }

  switch (nada) {
    case "pilih":
      beep(440, 0, 0.08, 0.15);
      break;
    case "benar":
      // Akord mayor naik — cerah dan memuaskan
      beep(523, 0, 0.12, 0.25); // C5
      beep(659, 0.1, 0.12, 0.25); // E5
      beep(784, 0.2, 0.2, 0.25); // G5
      break;
    case "salah":
      // Dua nada turun — pendek, tidak terlalu keras
      beep(330, 0, 0.1, 0.25, "square");
      beep(220, 0.12, 0.15, 0.2, "square");
      break;
    case "selesai":
      // Fanfare kecil
      beep(523, 0, 0.1, 0.3);
      beep(659, 0.12, 0.1, 0.3);
      beep(784, 0.24, 0.1, 0.3);
      beep(1047, 0.36, 0.25, 0.3);
      break;
  }
}

function getVibrasi(nada: Nada): number | number[] {
  switch (nada) {
    case "pilih":
      return 20;
    case "benar":
      return [30, 20, 30];
    case "salah":
      return [80, 40, 80];
    case "selesai":
      return [40, 20, 40, 20, 60];
    default:
      return 20;
  }
}

export function useHapticSound() {
  const konteksRef = useRef<AudioContext | null>(null);

  const mainkan = useCallback((nada: Nada) => {
    // Haptic (getaran)
    if (navigator.vibrate) {
      navigator.vibrate(getVibrasi(nada));
    }

    // Suara via Web Audio API — buat AudioContext saat dibutuhkan (butuh gesture)
    try {
      if (!konteksRef.current || konteksRef.current.state === "closed") {
        konteksRef.current = new AudioContext();
      }
      const ctx = konteksRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().then(() => mainkanNada(ctx, nada));
      } else {
        mainkanNada(ctx, nada);
      }
    } catch {
      // Browser tidak mendukung Web Audio — abaikan
    }
  }, []);

  return { mainkan };
}
