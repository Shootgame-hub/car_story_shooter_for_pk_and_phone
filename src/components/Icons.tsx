import {
  Crosshair,
  Flame,
  Gauge,
  Magnet,
  Radio,
  Rocket,
  RotateCw,
  Shield,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { VEHICLES, WEAPONS } from '../game/catalog';
import type { VehicleId, WeaponId } from '../game/types';

export function VehiclePreviewSvg({
  id,
  className = 'w-12 h-16',
}: {
  id: VehicleId;
  className?: string;
}) {
  if (id === 'titan') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="46" y="10" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="6" y="34" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="46" y="34" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="6" y="54" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="46" y="54" width="8" height="15" rx="2" fill="#15181b" />
        <rect x="10" y="6" width="40" height="68" rx="5" fill="#3f464f" stroke="#1a1d21" strokeWidth="2" />
        <rect x="14" y="11" width="32" height="16" rx="3" fill="#565f6b" />
        <rect x="14" y="8" width="32" height="3" fill="#fb923c" />
        <rect x="15" y="29" width="30" height="7" rx="1.5" fill="#1e293b" />
        <rect x="14" y="40" width="32" height="28" rx="2" fill="#2d333b" />
        <rect x="8" y="3" width="44" height="5" rx="1" fill="#1f2328" />
        <circle cx="30" cy="48" r="8" fill="#262b30" stroke="#111417" strokeWidth="1.5" />
        <rect x="27" y="26" width="6" height="22" rx="1" fill="#fb923c" />
      </svg>
    );
  }
  if (id === 'hornet') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="8" y="14" width="9" height="16" rx="3" fill="#181a1d" />
        <rect x="43" y="14" width="9" height="16" rx="3" fill="#181a1d" />
        <rect x="6" y="48" width="10" height="17" rx="3" fill="#181a1d" />
        <rect x="44" y="48" width="10" height="17" rx="3" fill="#181a1d" />
        <line x1="14" y1="22" x2="46" y2="22" stroke="#2a2e33" strokeWidth="3" />
        <line x1="12" y1="56" x2="48" y2="56" stroke="#2a2e33" strokeWidth="3" />
        <path d="M21 10H39L44 36L43 66H17L16 36L21 10Z" fill="#c27a1c" stroke="#4d2d09" strokeWidth="2" />
        <rect x="24" y="14" width="12" height="16" rx="2" fill="#d9932e" />
        <rect x="20" y="32" width="20" height="8" rx="2" fill="#1e293b" />
        <rect x="18" y="51" width="24" height="10" rx="2" fill="#26292e" />
        <circle cx="30" cy="46" r="7.5" fill="#262b30" stroke="#111417" strokeWidth="1.5" />
        <rect x="27.5" y="22" width="5" height="24" rx="1" fill="#fde047" />
      </svg>
    );
  }
  if (id === 'falcon') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="14" width="7" height="15" rx="2" fill="#111418" />
        <rect x="43" y="14" width="7" height="15" rx="2" fill="#111418" />
        <rect x="10" y="50" width="7" height="15" rx="2" fill="#111418" />
        <rect x="43" y="50" width="7" height="15" rx="2" fill="#111418" />
        <path d="M18 8H42L46 28V66L41 72H19L14 66V28L18 8Z" fill="#2d4b63" stroke="#0f1f2e" strokeWidth="2" />
        <path d="M21 12H39L42 29H18L21 12Z" fill="#3d6382" />
        <rect x="28.5" y="10" width="3" height="20" fill="#38bdf8" />
        <rect x="18" y="31" width="24" height="10" rx="2.5" fill="#0f172a" />
        <rect x="15" y="64" width="30" height="4" rx="1" fill="#1e293b" />
        <circle cx="30" cy="49" r="7.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="26.5" y="20" width="2.2" height="28" rx="0.5" fill="#94a3b8" />
        <rect x="31.3" y="20" width="2.2" height="28" rx="0.5" fill="#94a3b8" />
        <rect x="28.8" y="22" width="2.4" height="24" fill="#38bdf8" />
      </svg>
    );
  }
  if (id === 'python') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="8" y="14" width="8" height="16" rx="2" fill="#16181c" />
        <rect x="44" y="14" width="8" height="16" rx="2" fill="#16181c" />
        <rect x="8" y="48" width="8" height="16" rx="2" fill="#16181c" />
        <rect x="44" y="48" width="8" height="16" rx="2" fill="#16181c" />
        <rect x="13" y="7" width="34" height="66" rx="5" fill="#6d312c" stroke="#3b1512" strokeWidth="2" />
        <rect x="16" y="11" width="28" height="16" rx="2" fill="#8d433d" />
        <rect x="16" y="9" width="3.5" height="62" fill="#f43f5e" />
        <rect x="40.5" y="9" width="3.5" height="62" fill="#f43f5e" />
        <rect x="18" y="29" width="24" height="8" rx="1.5" fill="#1e293b" />
        <rect x="19" y="41" width="22" height="28" rx="2" fill="#271a19" />
        <circle cx="30" cy="49" r="7.5" fill="#27272a" stroke="#111417" strokeWidth="1.5" />
        <rect x="27" y="24" width="6" height="25" rx="1.5" fill="#f43f5e" />
      </svg>
    );
  }
  if (id === 'mammoth') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="9" width="11" height="64" rx="2.5" fill="#121417" />
        <rect x="45" y="9" width="11" height="64" rx="2.5" fill="#121417" />
        <rect x="5" y="16" width="9" height="3" fill="#2e333a" />
        <rect x="46" y="16" width="9" height="3" fill="#2e333a" />
        <rect x="5" y="34" width="9" height="3" fill="#2e333a" />
        <rect x="46" y="34" width="9" height="3" fill="#2e333a" />
        <rect x="5" y="52" width="9" height="3" fill="#2e333a" />
        <rect x="46" y="52" width="9" height="3" fill="#2e333a" />
        <rect x="12" y="7" width="36" height="66" rx="4" fill="#363b36" stroke="#191d19" strokeWidth="2" />
        <rect x="16" y="12" width="28" height="18" rx="2" fill="#4c544b" />
        <rect x="18" y="32" width="24" height="6" rx="1" fill="#1e293b" />
        <rect x="16" y="41" width="28" height="27" rx="2" fill="#2a2f2a" />
        <rect x="7" y="3" width="46" height="6" rx="1" fill="#f59e0b" />
        <rect x="14" y="3" width="7" height="6" fill="#181a1d" />
        <rect x="39" y="3" width="7" height="6" fill="#181a1d" />
        <circle cx="30" cy="49" r="8" fill="#262b30" stroke="#111417" strokeWidth="1.5" />
        <rect x="27" y="25" width="6" height="24" rx="1" fill="#f59e0b" />
      </svg>
    );
  }
  if (id === 'phantom') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="9" y="13" width="8" height="15" rx="2" fill="#0d0f13" />
        <rect x="43" y="13" width="8" height="15" rx="2" fill="#0d0f13" />
        <rect x="8" y="48" width="9" height="17" rx="2" fill="#0d0f13" />
        <rect x="43" y="48" width="9" height="17" rx="2" fill="#0d0f13" />
        <path d="M22 7H38L47 30V65L41 72H19L13 65V30L22 7Z" fill="#252630" stroke="#6d28d9" strokeWidth="2" />
        <rect x="23" y="12" width="14" height="16" rx="2" fill="#383a47" />
        <rect x="16" y="38" width="3" height="24" fill="#a78bfa" />
        <rect x="41" y="38" width="3" height="24" fill="#a78bfa" />
        <rect x="19" y="31" width="22" height="10" rx="3" fill="#090b10" />
        <rect x="16" y="65" width="28" height="3.5" fill="#a78bfa" />
        <circle cx="30" cy="49" r="7.5" fill="#18181b" stroke="#090b10" strokeWidth="1.5" />
        <rect x="27" y="21" width="6" height="27" rx="1" fill="#a78bfa" />
      </svg>
    );
  }
  if (id === 'valkyrie') {
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="11" width="8" height="15" rx="2" fill="#111618" />
        <rect x="46" y="11" width="8" height="15" rx="2" fill="#111618" />
        <rect x="5" y="34" width="8" height="15" rx="2" fill="#111618" />
        <rect x="47" y="34" width="8" height="15" rx="2" fill="#111618" />
        <rect x="6" y="54" width="8" height="14" rx="2" fill="#111618" />
        <rect x="46" y="54" width="8" height="14" rx="2" fill="#111618" />
        <path d="M12 31L3 47L12 60Z" fill="#18332f" />
        <path d="M48 31L57 47L48 60Z" fill="#18332f" />
        <path d="M18 6H42L48 24V66L41 73H19L12 66V24L18 6Z" fill="#1f423d" stroke="#10b981" strokeWidth="2" />
        <rect x="18" y="12" width="24" height="17" rx="2" fill="#2c5c55" />
        <rect x="19" y="31" width="22" height="9" rx="2" fill="#0f172a" />
        <rect x="19" y="8" width="22" height="3" fill="#10b981" />
        <rect x="17" y="66" width="26" height="3" fill="#10b981" />
        <circle cx="30" cy="49" r="8" fill="#1b2726" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="26.5" y="20" width="7" height="28" rx="1" fill="#10b981" />
      </svg>
    );
  }
  if (
    id === 'nomad' ||
    id === 'bastion' ||
    id === 'mirage' ||
    id === 'cerberus' ||
    id === 'spectre' ||
    id === 'aegis' ||
    id === 'apocalypse' ||
    id === 'hyperion'
  ) {
    const palette: Record<string, { body: string; hood: string; accent: string; wide?: boolean; wedge?: boolean }> = {
      nomad: { body: '#6b4f35', hood: '#8f6c49', accent: '#eab308' },
      bastion: { body: '#2c4157', hood: '#3f5d7a', accent: '#38bdf8', wide: true },
      mirage: { body: '#312e59', hood: '#47427d', accent: '#c084fc', wedge: true },
      cerberus: { body: '#5a1e1e', hood: '#7f2a2a', accent: '#f97316' },
      spectre: { body: '#1f2933', hood: '#323f4b', accent: '#2dd4bf', wedge: true },
      aegis: { body: '#2a3342', hood: '#3e4c63', accent: '#60a5fa', wide: true },
      apocalypse: { body: '#3d1c16', hood: '#5c281e', accent: '#f97316', wide: true },
      hyperion: { body: '#1d3247', hood: '#2b4d6e', accent: '#facc15', wedge: true },
    };
    const p = palette[id];
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        {p.wide ? (
          <>
            <rect x="6" y="10" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="10" width="8" height="15" rx="2" fill="#121417" />
            <rect x="6" y="34" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="34" width="8" height="15" rx="2" fill="#121417" />
            <rect x="6" y="54" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="54" width="8" height="15" rx="2" fill="#121417" />
          </>
        ) : (
          <>
            <rect x="9" y="14" width="8" height="15" rx="2" fill="#121417" />
            <rect x="43" y="14" width="8" height="15" rx="2" fill="#121417" />
            <rect x="9" y="49" width="8" height="15" rx="2" fill="#121417" />
            <rect x="43" y="49" width="8" height="15" rx="2" fill="#121417" />
          </>
        )}
        {p.wedge ? (
          <path d="M20 7H40L48 28V65L41 73H19L12 65V28L20 7Z" fill={p.body} stroke={p.accent} strokeWidth="2" />
        ) : (
          <rect x={p.wide ? 11 : 13} y="7" width={p.wide ? 38 : 34} height="66" rx="5" fill={p.body} stroke={p.accent} strokeWidth="2" />
        )}
        <rect x="16" y="12" width="28" height="17" rx="2" fill={p.hood} />
        <rect x="18" y="31" width="24" height="9" rx="2" fill="#0f172a" />
        <rect x="16" y="8" width="28" height="3" fill={p.accent} />
        <rect x="16" y="66" width="28" height="3" fill={p.accent} />
        <circle cx="30" cy="49" r="7.5" fill="#1e242b" stroke="#0f1215" strokeWidth="1.5" />
        <rect x="27" y="21" width="6" height="27" rx="1" fill={p.accent} />
      </svg>
    );
  }
  if (id !== 'kozak') {
    const v = VEHICLES[id];
    const cs = v?.chassisStyle ?? 'suv';
    const body = v?.primaryColor ?? '#4a5d3b';
    const hood = v?.secondaryColor ?? '#5f764b';
    const accent = v?.accentColor ?? '#fbbf24';
    const isTank = cs === 'tank';
    const wide = cs === 'fortress' || cs === 'gunship' || cs === 'truck' || isTank;
    const wedge = cs === 'interceptor' || cs === 'stealth';
    const compact = cs === 'buggy';
    return (
      <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
        {isTank ? (
          <>
            <rect x="4" y="9" width="11" height="64" rx="2.5" fill="#121417" />
            <rect x="45" y="9" width="11" height="64" rx="2.5" fill="#121417" />
            <rect x="5" y="18" width="9" height="3" fill="#2e333a" />
            <rect x="46" y="18" width="9" height="3" fill="#2e333a" />
            <rect x="5" y="36" width="9" height="3" fill="#2e333a" />
            <rect x="46" y="36" width="9" height="3" fill="#2e333a" />
            <rect x="5" y="54" width="9" height="3" fill="#2e333a" />
            <rect x="46" y="54" width="9" height="3" fill="#2e333a" />
          </>
        ) : wide ? (
          <>
            <rect x="6" y="10" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="10" width="8" height="15" rx="2" fill="#121417" />
            <rect x="6" y="34" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="34" width="8" height="15" rx="2" fill="#121417" />
            <rect x="6" y="54" width="8" height="15" rx="2" fill="#121417" />
            <rect x="46" y="54" width="8" height="15" rx="2" fill="#121417" />
          </>
        ) : (
          <>
            <rect x="9" y={compact ? 15 : 14} width="8" height={compact ? 14 : 15} rx="2" fill="#121417" />
            <rect x="43" y={compact ? 15 : 14} width="8" height={compact ? 14 : 15} rx="2" fill="#121417" />
            <rect x="9" y={compact ? 47 : 49} width="8" height={compact ? 14 : 15} rx="2" fill="#121417" />
            <rect x="43" y={compact ? 47 : 49} width="8" height={compact ? 14 : 15} rx="2" fill="#121417" />
          </>
        )}
        {cs === 'gunship' && (
          <>
            <path d="M12 31L3 47L12 60Z" fill={hood} />
            <path d="M48 31L57 47L48 60Z" fill={hood} />
          </>
        )}
        {wedge ? (
          <path d="M20 7H40L48 28V65L41 73H19L12 65V28L20 7Z" fill={body} stroke={accent} strokeWidth="2" />
        ) : (
          <rect
            x={wide ? 11 : compact ? 15 : 13}
            y={compact ? 11 : 7}
            width={wide ? 38 : compact ? 30 : 34}
            height={compact ? 58 : 66}
            rx={isTank ? 3 : 5}
            fill={body}
            stroke={accent}
            strokeWidth="2"
          />
        )}
        <rect x={compact ? 18 : 16} y={compact ? 15 : 12} width={compact ? 24 : 28} height="16" rx="2" fill={hood} />
        <rect x="18" y="31" width="24" height="8" rx="2" fill="#0f172a" />
        <rect x="17" y={compact ? 11 : 8} width="26" height="3" fill={accent} />
        <rect x="17" y={compact ? 64 : 66} width="26" height="3" fill={accent} />
        <circle cx="30" cy="49" r="7.5" fill="#1e242b" stroke="#0f1215" strokeWidth="1.5" />
        <rect x="27" y="21" width="6" height="27" rx="1" fill={accent} />
      </svg>
    );
  }
  // kozak
  return (
    <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
      <rect x="9" y="14" width="8" height="16" rx="2" fill="#181a1d" />
      <rect x="43" y="14" width="8" height="16" rx="2" fill="#181a1d" />
      <rect x="9" y="48" width="8" height="16" rx="2" fill="#181a1d" />
      <rect x="43" y="48" width="8" height="16" rx="2" fill="#181a1d" />
      <rect x="13" y="8" width="34" height="62" rx="6" fill="#4a5d3b" stroke="#1e2518" strokeWidth="2" />
      <rect x="17" y="13" width="26" height="16" rx="3" fill="#5f764b" />
      <rect x="25" y="17" width="10" height="8" rx="1" fill="#38462c" />
      <rect x="17" y="31" width="26" height="8" rx="1.5" fill="#1e293b" />
      <rect x="16" y="42" width="28" height="22" rx="2" fill="#3d4c31" />
      <rect x="12" y="5" width="36" height="4" rx="1" fill="#272c32" />
      <circle cx="30" cy="48" r="7.5" fill="#262b30" stroke="#111417" strokeWidth="1.5" />
      <rect x="28" y="21" width="4" height="26" rx="1" fill="#fbbf24" />
    </svg>
  );
}

export function WeaponSilhouette({
  id,
  className = 'w-10 h-5',
  color = 'currentColor',
}: {
  id: WeaponId;
  className?: string;
  color?: string;
}) {
  const ts = WEAPONS[id]?.turretStyle;
  if (id === 'dshk' || ts === 'heavy_mg') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="8" width="16" height="6" rx="1" fill={color} />
        <rect x="8" y="13" width="6" height="4" rx="0.8" fill={color} opacity="0.7" />
        <rect x="19" y="9.2" width="23" height="3.2" rx="0.8" fill={color} />
        <rect x="41" y="8" width="5" height="5.6" rx="0.8" fill={color} />
        <circle cx="24" cy="10.8" r="0.9" fill="#181b20" />
        <circle cx="29" cy="10.8" r="0.9" fill="#181b20" />
        <circle cx="34" cy="10.8" r="0.9" fill="#181b20" />
      </svg>
    );
  }
  if (id === 'shotgun' || ts === 'shotgun') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="6" width="16" height="8" rx="1.5" fill={color} />
        <rect x="20" y="6.5" width="21" height="3.2" rx="0.8" fill={color} />
        <rect x="20" y="10.5" width="21" height="3.2" rx="0.8" fill={color} />
        <rect x="40" y="5.5" width="4" height="9" rx="0.8" fill={color} />
      </svg>
    );
  }
  if (id === 'vulcan' || ts === 'minigun') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="15" height="10" rx="1.5" fill={color} />
        <rect x="18" y="5.5" width="26" height="2" rx="0.6" fill={color} />
        <rect x="18" y="9" width="27" height="2" rx="0.6" fill={color} />
        <rect x="18" y="12.5" width="26" height="2" rx="0.6" fill={color} />
        <rect x="25" y="4.5" width="2.8" height="11" rx="0.5" fill="#181b20" />
        <rect x="35" y="4.5" width="2.8" height="11" rx="0.5" fill="#181b20" />
      </svg>
    );
  }
  if (id === 'railgun' || ts === 'railgun') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="14" height="10" rx="1.5" fill={color} />
        <rect x="17" y="4.8" width="28" height="3" rx="0.8" fill={color} />
        <rect x="17" y="12.2" width="28" height="3" rx="0.8" fill={color} />
        <rect x="17" y="9" width="24" height="2" fill="#ffffff" opacity="0.9" />
      </svg>
    );
  }
  if (id === 'viper' || ts === 'twin_acid') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="14" height="10" rx="1.5" fill={color} />
        <rect x="17" y="5.5" width="24" height="3" rx="0.8" fill={color} />
        <rect x="17" y="11.5" width="24" height="3" rx="0.8" fill={color} />
        <rect x="26" y="4.5" width="4" height="11" rx="0.8" fill="#181b20" />
        <rect x="41" y="5" width="4" height="4" rx="0.6" fill="#bbf7d0" />
        <rect x="41" y="11" width="4" height="4" rx="0.6" fill="#bbf7d0" />
      </svg>
    );
  }
  if (id === 'flak' || ts === 'flak') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="16" height="10" rx="1.5" fill={color} />
        <rect x="19" y="7" width="21" height="6" rx="1" fill={color} />
        <rect x="39" y="5.5" width="6" height="9" rx="1" fill={color} />
        <rect x="8" y="2.5" width="6" height="2.5" rx="0.5" fill={color} opacity="0.8" />
        <rect x="8" y="15" width="6" height="2.5" rx="0.5" fill={color} opacity="0.8" />
      </svg>
    );
  }
  if (id === 'hydra' || ts === 'hydra') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="3.5" width="26" height="13" rx="2.5" fill={color} opacity="0.9" />
        <rect x="10" y="6" width="18" height="8" rx="1" fill="#181b20" />
        <polygon points="32,5 40,7 32,9" fill="#fef08a" />
        <polygon points="32,8 43,10 32,12" fill="#ef4444" />
        <polygon points="32,11 40,13 32,15" fill="#fef08a" />
      </svg>
    );
  }
  if (id === 'solar' || ts === 'flamer') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <circle cx="9" cy="6" r="3.5" fill={color} />
        <circle cx="9" cy="14" r="3.5" fill={color} />
        <rect x="12" y="6" width="18" height="8" rx="1.5" fill={color} />
        <polygon points="30,6 42,3 42,17 30,14" fill="#fde047" />
        <rect x="30" y="8" width="9" height="4" rx="1" fill={color} />
      </svg>
    );
  }
  if (id === 'thunder' || ts === 'thunder') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="2" y="4" width="15" height="12" rx="1.5" fill={color} />
        <rect x="17" y="4" width="27" height="3.2" rx="0.8" fill="#e5e7eb" />
        <rect x="17" y="12.8" width="27" height="3.2" rx="0.8" fill="#e5e7eb" />
        <rect x="17" y="8.2" width="25" height="3.6" rx="0.6" fill={color} />
        <rect x="23" y="6.8" width="8" height="6.4" rx="1" fill="#ddd6fe" />
      </svg>
    );
  }
  if (id === 'gauss' || id === 'laser' || ts === 'laser') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="14" height="10" rx="1.5" fill="#334155" />
        <rect x="17" y="5" width="26" height="2.6" rx="0.6" fill="#e5e7eb" />
        <rect x="17" y="12.4" width="26" height="2.6" rx="0.6" fill="#e5e7eb" />
        <rect x="17" y="8.4" width="28" height="3.2" rx="0.8" fill={color} />
      </svg>
    );
  }
  if (id === 'cryo' || ts === 'cryo') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="16" height="10" rx="2" fill="#0c4a6e" />
        <rect x="19" y="6.5" width="22" height="7" rx="1" fill={color} />
        <rect x="40" y="5" width="5" height="10" rx="1" fill="#e0f2fe" />
      </svg>
    );
  }
  if (id === 'sawblade' || ts === 'sawblade') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="6" width="18" height="8" rx="1.5" fill="#3f3f46" />
        <circle cx="30" cy="10" r="7.5" fill={color} />
        <circle cx="30" cy="10" r="3" fill="#18181b" />
        <rect x="20" y="9" width="20" height="2" fill="#fef3c7" opacity="0.6" />
      </svg>
    );
  }
  if (id === 'tesla' || ts === 'tesla') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="6" width="15" height="8" rx="1.5" fill="#1e293b" />
        <rect x="18" y="8.5" width="18" height="3" fill={color} />
        <rect x="22" y="4" width="3" height="12" fill="#e0f2fe" />
        <rect x="29" y="5" width="3" height="10" fill="#e0f2fe" />
        <circle cx="39" cy="10" r="4.5" fill={color} />
      </svg>
    );
  }
  if (id === 'mortar_mg' || ts === 'mortar') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="4" width="16" height="12" rx="2" fill="#44403c" />
        <rect x="19" y="6" width="21" height="8" rx="1" fill={color} />
        <rect x="39" y="4.5" width="5" height="11" rx="1" fill="#fde68a" />
      </svg>
    );
  }
  if (id === 'vortex' || ts === 'vortex') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="15" height="10" rx="2" fill="#312e81" />
        <circle cx="29" cy="10" r="7.5" fill={color} />
        <circle cx="29" cy="10" r="3.6" fill="#09090b" />
        <rect x="18" y="8.5" width="8" height="3" fill={color} />
      </svg>
    );
  }
  if (id === 'omega' || ts === 'omega') {
    return (
      <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="4" width="18" height="12" rx="2" fill="#27272a" stroke={color} strokeWidth="1.5" />
        <rect x="21" y="4.5" width="22" height="3" rx="0.8" fill={color} />
        <rect x="21" y="12.5" width="22" height="3" rx="0.8" fill={color} />
        <rect x="21" y="8.2" width="25" height="3.6" rx="0.8" fill="#fda4af" />
      </svg>
    );
  }
  // plasma
  return (
    <svg viewBox="0 0 48 20" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="5" width="17" height="10" rx="2" fill={color} />
      <circle cx="22" cy="10" r="5" fill={color} opacity="0.85" />
      <circle cx="22" cy="10" r="2.2" fill="#ffffff" />
      <rect x="26" y="7" width="16" height="6" rx="1.5" fill={color} />
      <rect x="41" y="5.5" width="4" height="9" rx="1" fill={color} />
    </svg>
  );
}

export function UpgradeIcon({ iconKey, color }: { iconKey: string; color: string }) {
  if (iconKey in WEAPONS) {
    return <WeaponSilhouette id={iconKey} className="w-12 h-6" color={color} />;
  }
  const props = { className: 'w-6 h-6', style: { color } };
  switch (iconKey) {
    case 'caliber':
    case 'stabilizer':
      return <Crosshair {...props} />;
    case 'firerate':
      return <Gauge {...props} />;
    case 'ricochet':
      return <RotateCw {...props} />;
    case 'armor':
      return <Shield {...props} />;
    case 'regen':
      return <Wrench {...props} />;
    case 'engine':
    case 'nitro':
    case 'spikes':
      return <Flame {...props} />;
    case 'magnet':
      return <Magnet {...props} />;
    case 'emp':
      return <Zap {...props} />;
    case 'missiles':
      return <Rocket {...props} />;
    case 'overdrive':
      return <Sparkles {...props} />;
    case 'drone':
      return <Radio {...props} />;
    default:
      return <Crosshair {...props} />;
  }
}

export function SkillIcon({ id, className = 'w-5 h-5' }: { id: 'nitro' | 'emp' | 'missiles' | 'overdrive'; className?: string }) {
  if (id === 'nitro') return <Flame className={className} />;
  if (id === 'emp') return <Zap className={className} />;
  if (id === 'missiles') return <Rocket className={className} />;
  return <Wrench className={className} />;
}
