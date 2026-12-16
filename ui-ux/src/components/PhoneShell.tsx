import type { ReactNode } from 'react';
import { Wifi, BatteryCharging, Signal } from 'lucide-react';

interface PhoneShellProps {
  children: ReactNode;
}

export function PhoneShell({ children }: PhoneShellProps) {
  return (
    <div className="relative w-full h-full sm:w-[392px] sm:h-[min(812px,calc(100vh-104px))] sm:rounded-[48px] bg-[#0F0F14] sm:border-[6px] sm:border-[#222230] sm:shadow-[0_32px_90px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] flex flex-col overflow-hidden">
      {/* Android Status Bar (visible inside desktop phone frame) */}
      <div className="hidden sm:flex items-center justify-between px-7 pt-3 pb-1.5 bg-[#0F0F14] text-white/90 text-[11px] font-semibold shrink-0 select-none relative">
        <span className="font-mono tabular-nums">9:41</span>
        {/* Punch-hole front camera */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3.5 h-3.5 rounded-full bg-[#060608] ring-1 ring-white/10"
        />
        <div className="flex items-center gap-1.5 text-white/85">
          <Signal className="w-3.5 h-3.5" />
          <Wifi className="w-3.5 h-3.5" />
          <BatteryCharging className="w-4 h-4 text-[#00E676]" />
        </div>
      </div>

      {/* Screen Content Area */}
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>

      {/* Android Bottom Gesture Pill */}
      <div className="hidden sm:flex items-center justify-center py-2 bg-[#0F0F14] shrink-0">
        <div className="w-28 h-1 rounded-full bg-white/25" />
      </div>
    </div>
  );
}
