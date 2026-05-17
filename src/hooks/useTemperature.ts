import { useState, useEffect } from "react";

export function useTemperature(coords: { lat: number; lng: number } | null) {
  const [temp, setTemp] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!coords) return;
    setLoading(true);
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current=temperature_2m&timezone=auto`
    )
      .then((r) => r.json())
      .then((json) => {
        const t = json?.current?.temperature_2m;
        setTemp(typeof t === "number" ? Math.round(t) : null);
      })
      .catch(() => setTemp(null))
      .finally(() => setLoading(false));
  }, [coords?.lat, coords?.lng]);

  return { temp, loading };
}
