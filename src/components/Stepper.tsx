interface Step {
  key: string;
  label: string;
  caption?: string;
  state: 'done' | 'current' | 'todo';
}

export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <div>
      <div className="flex items-center">
        {steps.map((s, i) => (
          <div key={s.key} className="contents">
            {i > 0 && <div className={`h-0.5 flex-1 ${s.state === 'todo' ? 'bg-mist-200' : 'bg-primary'}`} />}
            <span
              className={
                s.state === 'done' ? 'size-3.5 rounded-full border-2 border-primary bg-primary'
                : s.state === 'current' ? 'size-3.5 rounded-full border-2 border-primary bg-primary ring-4 ring-primary/20'
                : 'size-3.5 rounded-full border-2 border-mist-300 bg-white'
              }
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between">
        {steps.map((s) => (
          <div key={s.key} className="flex flex-col items-center text-center" style={{ width: `${100 / steps.length}%` }}>
            <span className={`text-[9.5px] font-semibold ${s.state === 'todo' ? 'text-mist-400' : 'text-primary'}`}>{s.label}</span>
            {s.caption && <span className="text-[9px] text-mist-400">{s.caption}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
