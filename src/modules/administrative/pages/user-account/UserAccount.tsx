import { useState } from "react";
import CreateAccountForm from "./components/CreateAccountForm";
import RegisteredAccountList from "./components/RegisteredAccountList";

type TabType = "create" | "registered";

export default function UserAccount() {
  const [activeTab, setActiveTab] = useState<TabType>("create");

  return (
    <div className="w-full pb-10">
      {/* Tab bar */}
      <div className="mb-6 flex items-end gap-8 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab("create")}
          className={`relative pb-3 text-sm font-medium transition-colors ${
            activeTab === "create"
              ? "text-primary"
              : "text-[#A5A5A5] hover:text-gray-600"
          }`}
        >
          Create Account
          {activeTab === "create" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("registered")}
          className={`relative pb-3 text-sm font-medium transition-colors ${
            activeTab === "registered"
              ? "text-primary"
              : "text-[#A5A5A5] hover:text-gray-600"
          }`}
        >
          Registered Account
          {activeTab === "registered" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* Tab content */}
      {activeTab === "create" && (
        <CreateAccountForm onViewAccounts={() => setActiveTab("registered")} />
      )}
      {activeTab === "registered" && <RegisteredAccountList />}
    </div>
  );
}
