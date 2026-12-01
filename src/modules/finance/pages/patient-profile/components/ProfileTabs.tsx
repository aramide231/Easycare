// ─── Types ────────────────────────────────────────────────────────────────────

export type ProfileTab = "health" | "financial" | "documents";

type Props = {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Design spec — three tabs with connecting line:
 *
 *  [Health Information]──●──[Financial Information]──────[Attached Documents]
 *
 *  Active tab:   bg-[#573FD1] white text, rounded-lg
 *  Inactive tab: white bg, gray border, gray text, rounded-lg
 *  Connector:    horizontal line between tabs with a purple dot on the active side
 */
const ProfileTabs = ({ activeTab, onTabChange }: Props) => {
  const tabs: { key: ProfileTab; label: string }[] = [
    { key: "health",    label: "Health Information"  },
    { key: "financial", label: "Financial Information" },
    { key: "documents", label: "Attached Documents"   },
  ];

  return (
    <div className="flex items-center gap-0">
      {tabs.map((tab, i) => (
        <div key={tab.key} className="flex items-center">
          {/* Connector line before all tabs except the first */}
          {i > 0 && (
            <div className="flex items-center">
              <div className="h-px w-6 bg-gray-300" />
              <div
                className={`h-2 w-2 shrink-0 rounded-full ${
                  activeTab === tab.key ? "bg-[#573FD1]" : "bg-gray-300"
                }`}
              />
              <div className="h-px w-6 bg-gray-300" />
            </div>
          )}

          {/* Tab button */}
          <button
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-[#573FD1] text-white shadow-sm"
                : "border border-gray-300 bg-white text-gray-500 hover:border-[#573FD1] hover:text-[#573FD1]"
            }`}
          >
            {tab.label}
          </button>
        </div>
      ))}
    </div>
  );
};

export default ProfileTabs;
