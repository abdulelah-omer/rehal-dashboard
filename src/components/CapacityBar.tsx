import { kg } from '@/lib/format';

export function CapacityBar({ booked, capacity }: { booked: number; capacity: number }) {
  const pct = Math.min(100, Math.round((booked / capacity) * 100));
  const nearFull = pct >= 90;
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-2 flex-1 rounded-full bg-mist-100">
        <div
          className={`h-full rounded-full ${nearFull ? 'bg-warn' : 'bg-gradient-to-r from-primary to-accent'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`tnum whitespace-nowrap text-[11px] ${nearFull ? 'font-semibold text-warn' : 'text-mist-500'}`}>
        {kg(booked)} / {kg(capacity)} kg
      </span>
    </div>
  );
}
