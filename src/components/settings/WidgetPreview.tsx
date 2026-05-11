import React from "react";
import { GivraWordmark } from "@/components/brand/GivraMark";

interface WidgetPreviewProps {
  name: string;
  logoUrl: string | null;
  primaryColor: string;
}

export function WidgetPreview({ name, logoUrl, primaryColor }: WidgetPreviewProps) {
  const hexColor = primaryColor.startsWith("#") ? primaryColor : `#${primaryColor}`;

  return (
    <div className="flex flex-col">
      <label className="mb-4 text-sm font-medium text-muted-foreground">
        This is what your donors will see
      </label>
      
      <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[24px] border border-gray-100 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] font-sans">
        
        {/* Header */}
        <div className="flex items-center gap-3 p-5 pb-4 border-b border-gray-50/50">
          {logoUrl ? (
            <div className="h-10 w-10 overflow-hidden rounded-full border border-gray-100 flex-shrink-0">
              <img src={logoUrl} alt={name || "Organization"} className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
              <span className="text-gray-400 font-medium text-sm">
                {(name || "?").charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="truncate font-semibold text-gray-900 text-[15px]">
              {name || "Your Organisation Name"}
            </h3>
            <p className="text-[13px] text-gray-500">Verified Organization</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 pt-5">
          <h2 className="text-[22px] font-bold text-gray-900 leading-tight mb-5">
            Help us build 100 water wells
          </h2>

          {/* Progress */}
          <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: "65%", backgroundColor: hexColor }}
            />
          </div>
          <div className="mb-8 flex justify-between text-[13px]">
            <span className="font-medium text-gray-900">$32,500 <span className="text-gray-500 font-normal">raised</span></span>
            <span className="text-gray-500">of $50,000</span>
          </div>

          {/* Amount Selection */}
          <div className="mb-6 flex flex-col items-center justify-center py-4">
            <span className="text-gray-400 text-sm font-medium mb-1">Select amount</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-medium text-gray-400">$</span>
              <span className="text-5xl font-bold tracking-tight text-gray-900">50</span>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-4 gap-2">
            {[10, 25, 50, 100].map((amt) => (
              <button
                key={amt}
                className={`rounded-xl py-2.5 text-[15px] font-medium transition-all ${
                  amt === 50
                    ? "text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 border border-gray-100"
                }`}
                style={amt === 50 ? { backgroundColor: hexColor } : {}}
              >
                ${amt}
              </button>
            ))}
          </div>

          {/* CTA */}
          <button
            className="w-full rounded-xl py-4 text-[16px] font-semibold text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ backgroundColor: hexColor }}
          >
            Donate $50
          </button>

          {/* Footer */}
          <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Secured by Givra</span>
          </div>
        </div>
      </div>
    </div>
  );
}
