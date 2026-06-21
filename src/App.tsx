import { useState, useEffect } from 'react';

import acIcon from './assets/ac.png';
import fridgeIcon from './assets/fridge.png';
import heaterIcon from './assets/heater.png';

const DEVICE = {
  name: 'Air Conditioner',
  icon: acIcon,
  thresholds: {
    warningTemp: 40,
    dangerTemp: 55,
    warningCurrent: 5,
    dangerCurrent: 8,
  },
  faultLabels: {
    tempWarning: 'Possible Poor Ventilation or Low Refrigerant',
    tempDanger: 'Overheating — Compressor at Risk',
    currentWarning: 'High Current Draw — Check Filter',
    currentDanger: 'Electrical Overload — Stop Device',
  },
};

const GUIDE = [
  'Mount the Voltify Box on the wall near or behind the AC unit.',
  'Attach the DS18B20 temperature sensor to the AC body near the airflow outlet.',
  'Place the KY-038 sound sensor near the fan or compressor area.',
  'Connect the ACS712 current sensor to the power cable safely.',
  'Open the dashboard and verify that live readings are updating.',
];

const SELECTOR = [
  { key: 'ac', label: 'Air Conditioner', icon: acIcon, live: true },
  { key: 'fridge', label: 'Refrigerator', icon: fridgeIcon, live: false },
  { key: 'heater', label: 'Water Heater', icon: heaterIcon, live: false },
];

function diagnose(temp: number, current: number) {
  const t = DEVICE.thresholds;
  const f = DEVICE.faultLabels;
  if (temp > t.dangerTemp)
    return {
      status: 'Danger',
      color: 'text-red-500',
      health: 25,
      faultType: f.tempDanger,
      message: 'Critical temperature detected. Immediate action required.',
      recommendation:
        'Turn off the device immediately. Allow it to cool. Call a technician before restarting.',
    };
  if (current > t.dangerCurrent)
    return {
      status: 'Danger',
      color: 'text-red-500',
      health: 20,
      faultType: f.currentDanger,
      message: 'Critical electrical overload detected.',
      recommendation:
        'Disconnect the device from power. Check the wiring and contact a certified electrician.',
    };
  if (temp > t.warningTemp)
    return {
      status: 'Warning',
      color: 'text-amber',
      health: 58,
      faultType: f.tempWarning,
      message: 'Temperature is higher than the normal range for this device.',
      recommendation:
        'Check ventilation clearance. Clean filters or coils. Monitor for the next 30 minutes.',
    };
  if (current > t.warningCurrent)
    return {
      status: 'Warning',
      color: 'text-amber',
      health: 62,
      faultType: f.currentWarning,
      message: 'Current draw is above the expected baseline.',
      recommendation:
        'Clean filters, check for blockages, and monitor whether current returns to normal levels.',
    };
  return {
    status: 'Normal',
    color: 'text-teal',
    health: 92,
    faultType: 'No Fault Detected',
    message: 'Device is operating within normal parameters.',
    recommendation: 'No action needed. Continue regular monitoring.',
  };
}

export default function App() {
  const [selectedDevice, setSelectedDevice] = useState<string>('ac');
  const [showGuide, setShowGuide] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('--');
  const [data, setData] = useState({
    temperature: '--',
    current: '--',
    energy: '--',
  });
  const [chartData, setChartData] = useState<{ temp: number; time: string }[]>(
    []
  );
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          'https://api.thingspeak.com/channels/3010807/feeds.json?api_key=F85TAMK7GJKBQ1XE&results=12'
        );
        const json = await res.json();
        const feeds = json.feeds;
        if (!feeds || feeds.length === 0) return;
        const latest = feeds[feeds.length - 1];
        setData({
          temperature: latest.field1 ? Number(latest.field1).toFixed(1) : '--',
          current: latest.field2 ? Number(latest.field3).toFixed(2) : '--',
          energy: latest.field3 ? Number(latest.field3).toFixed(2) : '--',
        });
        setChartData(
          feeds.map((f: any) => ({
            temp: Number(f.field1) || 0,
            time: new Date(f.created_at).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }),
          }))
        );
        setLastUpdated(
          new Date().toLocaleTimeString('en-US', { hour12: false })
        );
      } catch (err) {
        console.log('ThingSpeak fetch error:', err);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const temp = Number(data.temperature);
  const current = Number(data.current);
  const diagnosis = diagnose(
    isNaN(temp) ? 0 : temp,
    isNaN(current) ? 0 : current
  );
  const maxTemp = Math.max(...chartData.map((d) => d.temp), 1);
  const minTemp = Math.min(...chartData.map((d) => d.temp));

  // ─── Chart helpers ────────────────────────────────────────
  const getH = (t: number) =>
    Math.max(((t - (minTemp - 1)) / (maxTemp - minTemp + 2)) * 130, 8);

  const points = chartData.map((item, i) => {
    const x = i * 50 + 25;
    const y = 150 - getH(item.temp);
    return { x, y, ...item };
  });

  return (
    <div className="min-h-screen bg-bg text-white">
      {/* Minimal top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-bg/80 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-teal/10 border border-teal/30 flex items-center justify-center glow-teal">
            ⚡
          </div>
          <span className="font-syne font-800 text-xl">Voltify</span>
        </div>
      </header>

      {/* Live Dashboard */}
      <section
        id="dashboard"
        className="relative pt-32 pb-28 bg-bg overflow-hidden"
      >
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <p className="text-xs text-teal uppercase tracking-[0.3em] mb-3">
              Live Data · ThingSpeak
            </p>
            <h2 className="font-syne font-800 text-3xl sm:text-5xl mb-4">
              Live Appliance Intelligence
            </h2>
            <p className="text-white/45 max-w-xl mx-auto text-sm">
              Real-time ESP32 sensor data with smart diagnosis and health
              scoring. Updates every 10 seconds.
            </p>
            {lastUpdated !== '--' && (
              <p className="text-xs text-white/30 mt-2 font-mono">
                Last updated: {lastUpdated}
              </p>
            )}
          </div>

          {/* Device selector */}
          <div className="flex justify-center gap-3 mb-8 flex-wrap">
            {SELECTOR.map(({ key, label, icon, live }) => (
              <button
                key={key}
                onClick={() => setSelectedDevice(key)}
                className={`px-5 py-2.5 rounded-xl transition flex items-center gap-2 text-sm font-medium ${
                  selectedDevice === key
                    ? 'bg-teal text-bg font-bold shadow-lg'
                    : 'bg-white/[0.06] hover:bg-teal/15 text-white/65 border border-white/10'
                }`}
              >
                <img src={icon} className="w-5 h-5 object-contain" />
                {label}
                {live ? (
                  <span className="flex items-center gap-1 text-[10px] bg-teal/15 text-teal border border-teal/30 px-1.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" />
                    LIVE
                  </span>
                ) : (
                  <span className="text-[10px] bg-white/10 text-white/40 px-1.5 py-0.5 rounded-full">
                    ⚪ OFFLINE
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Device card */}
          {selectedDevice === 'ac' ? (
            <div className="bg-surface rounded-3xl p-8 mb-6 border border-white/10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="text-center lg:text-left">
                  <img
                    src={acIcon}
                    className="w-24 h-24 object-contain mx-auto lg:mx-0 mb-4"
                  />
                  <h2 className="text-3xl font-syne font-700">{DEVICE.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="flex items-center gap-1.5 text-xs text-teal">
                      <span className="w-2 h-2 rounded-full bg-teal animate-pulse" />
                      ESP32 Connected
                    </span>
                    <span className="text-white/20">·</span>
                    <span className="text-xs text-white/35">ThingSpeak</span>
                  </div>
                </div>
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: 'Temperature',
                      value: data.temperature,
                      unit: '°C',
                      color: 'text-amber',
                    },
                    {
                      label: 'Current',
                      value: data.current,
                      unit: 'A',
                      color: 'text-violet',
                    },
                    {
                      label: 'Energy',
                      value: data.energy,
                      unit: 'kWh',
                      color: 'text-teal',
                    },
                  ].map(({ label, value, unit, color }) => (
                    <div
                      key={label}
                      className="bg-white/[0.04] p-5 rounded-2xl border border-white/10"
                    >
                      <p className="text-white/40 text-xs uppercase tracking-wider mb-2">
                        {label}
                      </p>
                      <h3 className={`text-3xl font-syne font-700 ${color}`}>
                        {value}{' '}
                        <span className="text-lg font-normal opacity-70">
                          {unit}
                        </span>
                      </h3>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface rounded-3xl p-12 mb-6 border border-white/10 flex flex-col items-center justify-center text-center gap-4">
              <img
                src={selectedDevice === 'fridge' ? fridgeIcon : heaterIcon}
                className="w-20 h-20 object-contain opacity-30"
              />
              <h2 className="text-2xl font-syne font-700 text-white/30">
                {selectedDevice === 'fridge' ? 'Refrigerator' : 'Water Heater'}
              </h2>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white/20" />
                <span className="text-xs text-white/30">
                  ESP32 Not Connected
                </span>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/30 text-sm">
                Coming Soon
              </span>
              <p className="text-white/25 text-sm max-w-sm">
                A dedicated ESP32 unit will be assigned to this appliance in the
                next phase.
              </p>
            </div>
          )}

          {/* Diagnosis + Chart + Recommendation — AC only */}
          {selectedDevice === 'ac' && (
            <>
              {/* Diagnosis */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
                <div className="bg-surface rounded-2xl p-6 border border-white/10">
                  <p className="text-white/35 text-xs uppercase tracking-wider mb-2">
                    Device Status
                  </p>
                  <h2
                    className={`text-4xl font-syne font-700 ${diagnosis.color}`}
                  >
                    {diagnosis.status}
                  </h2>
                  <p className="text-white/45 text-sm mt-2">
                    {diagnosis.message}
                  </p>
                </div>
                <div className="bg-surface rounded-2xl p-6 border border-white/10">
                  <p className="text-white/35 text-xs uppercase tracking-wider mb-2">
                    Fault Type
                  </p>
                  <h2 className="text-lg font-syne font-600 text-white leading-snug">
                    {diagnosis.faultType}
                  </h2>
                  <p className="text-white/35 text-xs mt-3">
                    Based on per-device threshold analysis
                  </p>
                </div>
                <div className="bg-surface rounded-2xl p-6 border border-white/10">
                  <p className="text-white/35 text-xs uppercase tracking-wider mb-2">
                    Health Score
                  </p>
                  <h2 className="text-4xl font-syne font-700 text-teal">
                    {diagnosis.health}%
                  </h2>
                  <div className="h-2.5 bg-white/10 rounded-full overflow-hidden mt-4">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        diagnosis.health > 70
                          ? 'bg-teal'
                          : diagnosis.health > 40
                          ? 'bg-amber'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${diagnosis.health}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-surface p-6 rounded-2xl border border-white/10 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-syne font-600">Temperature Trend</h3>
                  <div className="flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-lg p-1">
                    {(['bar', 'area'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setChartType(type)}
                        className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition ${
                          chartType === type
                            ? 'bg-teal text-bg font-bold'
                            : 'text-white/40 hover:text-white'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {chartData.length > 0 ? (
                  <div>
                    {/* Bar chart */}
                    {chartType === 'bar' && (
                      <div className="flex gap-1.5 items-end h-44 px-2">
                        {chartData.map((item, i) => (
                          <div
                            key={i}
                            className="flex-1 flex flex-col items-center gap-1"
                          >
                            <div
                              className="w-full flex items-end"
                              style={{ height: '160px' }}
                            >
                              <div
                                className="w-full bg-gradient-to-t from-teal/20 to-teal/70 rounded-t-md transition-all duration-500 border-t border-teal/40"
                                style={{ height: `${getH(item.temp)}px` }}
                                title={`${item.temp}°C at ${item.time}`}
                              />
                            </div>
                            <span className="text-[9px] text-white/25 font-mono">
                              {item.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Area chart */}
                    {chartType === 'area' && (
                      <div className="relative h-44 px-2">
                        <svg
                          viewBox={`0 0 ${chartData.length * 50} 160`}
                          className="w-full h-40"
                          preserveAspectRatio="none"
                        >
                          <defs>
                            <linearGradient
                              id="areaGrad"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#00E5B0"
                                stopOpacity="0.4"
                              />
                              <stop
                                offset="100%"
                                stopColor="#00E5B0"
                                stopOpacity="0.02"
                              />
                            </linearGradient>
                          </defs>
                          <polygon
                            fill="url(#areaGrad)"
                            points={[
                              ...points.map((p) => `${p.x},${p.y}`),
                              `${points[points.length - 1].x},155`,
                              `${points[0].x},155`,
                            ].join(' ')}
                          />
                          <polyline
                            fill="none"
                            stroke="#00E5B0"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            points={points
                              .map((p) => `${p.x},${p.y}`)
                              .join(' ')}
                          />
                          {points.map((p, i) => (
                            <circle
                              key={i}
                              cx={p.x}
                              cy={p.y}
                              r="3"
                              fill="#00E5B0"
                              opacity="0.8"
                            >
                              <title>
                                {p.temp}°C at {p.time}
                              </title>
                            </circle>
                          ))}
                        </svg>
                        <div className="flex justify-between px-1 mt-1">
                          {chartData.map((item, i) => (
                            <span
                              key={i}
                              className="text-[9px] text-white/25 font-mono"
                            >
                              {item.time}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-2 text-xs text-white/30 text-right font-mono">
                      Max: {maxTemp.toFixed(1)}°C · Min: {minTemp.toFixed(1)}°C
                    </div>
                  </div>
                ) : (
                  <div className="h-44 flex items-center justify-center text-white/25 text-sm">
                    Waiting for sensor data...
                  </div>
                )}
              </div>

              {/* Recommendation */}
              <div className="bg-surface p-6 rounded-2xl border border-white/10">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                  <div>
                    <p className="text-white/35 text-xs uppercase tracking-wider mb-2">
                      Smart Recommendation
                    </p>
                    <p className="text-white/70 text-sm leading-relaxed max-w-xl">
                      {diagnosis.recommendation}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowGuide(true)}
                    className="shrink-0 px-6 py-3 bg-teal text-bg rounded-xl font-bold text-sm whitespace-nowrap"
                  >
                    Installation Guide
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Installation Guide Modal */}
      {showGuide && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4"
          onClick={(e) => e.target === e.currentTarget && setShowGuide(false)}
        >
          <div className="bg-surface border border-white/10 rounded-3xl p-7 max-w-xl w-full max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-teal text-xs uppercase tracking-[0.25em] mb-2">
                  Installation Guide
                </p>
                <h2 className="text-2xl font-syne font-700">{DEVICE.name}</h2>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="text-white/40 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <ol className="space-y-4">
              {GUIDE.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-teal/10 border border-teal/30 flex items-center justify-center text-teal text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="text-white/60 text-sm leading-relaxed pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
            <button
              onClick={() => setShowGuide(false)}
              className="mt-7 w-full px-6 py-3 bg-teal text-bg rounded-xl font-bold"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
