import { useEffect, useState } from 'react';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=18.5497&longitude=-72.3025&current=temperature_2m&timezone=America%2FPort-au-Prince';

const REFRESH_INTERVAL = 5 * 60 * 1000;

type WeatherResponse = {
  current?: {
    temperature_2m?: number;
  };
};

export default function useWeather() {
  const [temperature, setTemperature] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(WEATHER_URL);
        if (!response.ok) return;
        const data = (await response.json()) as WeatherResponse;
        const value = data?.current?.temperature_2m;
        if (!cancelled && typeof value === 'number' && Number.isFinite(value)) {
          setTemperature(Math.round(value));
        }
      } catch {
        // Keep the last known value, the header still renders.
      }
    };

    load();
    const intervalId = window.setInterval(load, REFRESH_INTERVAL);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  return temperature;
}