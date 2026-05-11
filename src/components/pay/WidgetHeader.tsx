import type { WidgetConfig } from "./DonorWidget";

export function WidgetHeader({ config }: { config: WidgetConfig }) {
  return (
    <header className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
      {config.theme.logo_url ? (
        <img
          src={config.theme.logo_url}
          alt={config.theme.org_name}
          className="h-8 w-8 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
          {config.theme.org_name.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="flex-1 truncate">
        <h2 className="truncate text-sm font-semibold text-gray-900">{config.theme.org_name}</h2>
      </div>
    </header>
  );
}
