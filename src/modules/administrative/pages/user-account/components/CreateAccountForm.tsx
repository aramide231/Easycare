import { useState } from "react";
import StepIndicator from "./StepIndicator";
import PersonalInfoStep, { type PersonalInfoData } from "./PersonalInfoStep";
import DepartmentRoleStep, {
  type DepartmentRoleData,
} from "./DepartmentRoleStep";
import LoginDetailsStep, { type LoginDetailsData } from "./LoginDetailsStep";
import AccountCreatedModal from "./AccountCreatedModal";
import { saveStaff, staffOptions, type ManagedStaff, type StaffInput } from "@/api/staff";
import { usePatientLoad } from "@/components/patient/patientWorkspace";
import { useCommand } from "@/components/visits/visitWorkspace";
import { IS_DEMO } from "@/config/dataSource";

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Personal Info" },
  { id: 2, label: "Department & Role" },
  { id: 3, label: "Login Details" },
];

const EMPTY_PERSONAL_INFO: PersonalInfoData = {
  firstName: "",
  surname: "",
  middleName: "",
  phoneNumber: "",
  email: "",
  gender: "",
  stateCountry: "",
};

const EMPTY_DEPT_ROLE: DepartmentRoleData = {
  departmentId: "",
  role: "",
};

const EMPTY_LOGIN: LoginDetailsData = {
  username: "",
  currentPassword: "",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function deriveUsername(firstName: string, surname: string): string {
  const first = firstName.trim().charAt(0).toLowerCase();
  const last = surname.trim().toLowerCase().replace(/\s+/g, "");
  if (!first && !last) return "";
  if (!first) return last;
  if (!last) return first;
  return `${first}.${last}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  onViewAccounts: () => void;
};

export default function CreateAccountForm({ onViewAccounts }: Props) {
  const [currentStep, setCurrentStep] = useState(1);
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfoData>(EMPTY_PERSONAL_INFO);
  const [deptRole, setDeptRole] = useState<DepartmentRoleData>(EMPTY_DEPT_ROLE);
  const [loginDetails, setLoginDetails] =
    useState<LoginDetailsData>(EMPTY_LOGIN);
  const [savedStaff, setSavedStaff] = useState<ManagedStaff | null>(null);
  const [validation, setValidation] = useState("");
  const options = usePatientLoad("onboarding-staff-options", staffOptions);
  const create = useCommand((input: StaffInput, key) => saveStaff(null, input, key), ({ data }) => {
    setSavedStaff(data);
    setLoginDetails(EMPTY_LOGIN);
  });

  // ── Handlers ──────────────────────────────────────────────────────

  function handlePersonalInfoChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setValidation("");
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  }

  function handleDepartmentChange(id: string) {
    setDeptRole((prev) => prev.departmentId === id ? prev : { departmentId: id, role: "" });
  }

  function handleRoleChange(role: string) {
    setDeptRole((prev) => ({ ...prev, role }));
  }

  function handleUsernameChange(value: string) {
    setLoginDetails((prev) => ({ ...prev, username: value }));
  }

  function handleNext() {
    if (currentStep === 1 && (!personalInfo.firstName.trim() || !personalInfo.surname.trim())) {
      setValidation("Enter the first name and surname.");
      return;
    }
    if (currentStep === 1 && personalInfo.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email.trim())) {
      setValidation("Enter a valid email address.");
      return;
    }
    setValidation("");
    if (currentStep === 2) {
      setLoginDetails((prev) => ({ ...prev, username: prev.username || deriveUsername(personalInfo.firstName, personalInfo.surname) }));
    }
    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function handleBack() {
    setValidation("");
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  function handleCancel() {
    setValidation("");
    setPersonalInfo(EMPTY_PERSONAL_INFO);
    setDeptRole(EMPTY_DEPT_ROLE);
    setLoginDetails(EMPTY_LOGIN);
    setCurrentStep(1);
  }

  function handleCreateAccount() {
    const username = loginDetails.username.trim().toLowerCase();
    if (!create.uncertain && !/^[a-z0-9][a-z0-9._-]{2,63}$/.test(username)) {
      setValidation("Use 3–64 letters, numbers, dots, underscores or hyphens.");
      return;
    }
    if (!create.uncertain && (!loginDetails.currentPassword || (IS_DEMO && loginDetails.currentPassword !== "demo-only"))) {
      setValidation(IS_DEMO ? "Enter demo-only." : "Enter your current password.");
      return;
    }
    setValidation("");
    void create.submit(() => ({
      username, first_name: personalInfo.firstName.trim(), last_name: personalInfo.surname.trim(),
      middle_name: personalInfo.middleName.trim() || null, email: personalInfo.email.trim() || null,
      staff_code: null, department_id: deptRole.departmentId ? Number(deptRole.departmentId) : null,
      role_codes: deptRole.role ? [deptRole.role] : [], is_active: true,
      current_password: loginDetails.currentPassword,
    }));
    setLoginDetails((prev) => ({ ...prev, currentPassword: "" }));
  }

  function handleCreateAnother() {
    // Reset everything and start fresh
    setPersonalInfo(EMPTY_PERSONAL_INFO);
    setDeptRole(EMPTY_DEPT_ROLE);
    setLoginDetails(EMPTY_LOGIN);
    setCurrentStep(1);
    setSavedStaff(null);
  }

  function handleViewAccounts() {
    setSavedStaff(null);
    onViewAccounts();
  }

  // ── Render ────────────────────────────────────────────────────────

  return (
    <>
      <div className="mx-auto w-full max-w-4xl">
        {/* Page title + subtitle — above the card */}
        <div className="mb-6 flex flex-col items-center gap-1">
          <h1 className="text-xl font-semibold text-gray-900">
            Create an Account
          </h1>
          <p className="text-sm text-[#A5A5A5]">
            Fill the form to create a staff member's account
          </p>
        </div>

        {/* Step indicator — above the card */}
        <div className="mb-6">
          <StepIndicator currentStep={currentStep} steps={STEPS} />
        </div>

        {/* White card */}
        <div className="rounded-xl border border-gray-200 bg-white px-8 py-8 shadow-sm">
          {validation && <p role="alert" className="mb-4 text-sm text-red-700">{validation}</p>}
          {create.error && <div role="alert" className="mb-4 text-sm text-red-700"><p>{create.error}</p>{Object.entries(create.errors).map(([field, messages]) => <p key={field}>{messages.join(" ")}</p>)}</div>}
          {create.uncertain && <p role="status" className="mb-4 text-sm text-orange-700">Creation is unconfirmed. Retry or check registered accounts.</p>}
          {create.blocked && <button type="button" className="mb-4 text-sm text-primary underline" onClick={onViewAccounts}>Check registered accounts</button>}
          <fieldset disabled={create.locked}>
          {currentStep === 1 && (
            <PersonalInfoStep
              formData={personalInfo}
              handleChange={handlePersonalInfoChange}
            />
          )}

          {currentStep === 2 && options.data && (
            <DepartmentRoleStep
              formData={deptRole}
              options={options.data.data}
              onDepartmentChange={handleDepartmentChange}
              onRoleChange={handleRoleChange}
            />
          )}
          {currentStep === 2 && options.loading && <p role="status">Loading departments and roles…</p>}
          {currentStep === 2 && options.error && <p role="alert">{options.error} <button type="button" className="text-primary underline" onClick={options.reload}>Try again</button></p>}

          {currentStep === 3 && (
            <LoginDetailsStep
              formData={loginDetails}
              onUsernameChange={handleUsernameChange}
              onPasswordChange={(currentPassword) => setLoginDetails((prev) => ({ ...prev, currentPassword }))}
              demo={IS_DEMO}
            />
          )}
          </fieldset>

          {/* Action buttons */}
          <div className="mt-8 flex items-center justify-between">
            {/* Left: Cancel on step 1, Back on steps 2+ */}
            {currentStep === 1 ? (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-primary bg-[#EEF2FF] px-8 py-2.5 text-sm font-medium text-primary hover:bg-indigo-100"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBack}
                disabled={create.locked}
                className="rounded-lg border border-primary bg-[#EEF2FF] px-8 py-2.5 text-sm font-medium text-primary hover:bg-indigo-100"
              >
                Back
              </button>
            )}

            {/* Right: Next on steps 1–2, Create Account on step 3 */}
            {currentStep < STEPS.length ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={currentStep === 2 && !options.data}
                className="rounded-lg bg-primary px-10 py-2.5 text-sm font-medium text-white hover:bg-primary/90"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreateAccount}
                disabled={create.busy || create.blocked}
                className="rounded-lg bg-primary px-10 py-2.5 text-sm font-medium text-white hover:bg-primary/90"
              >
                {create.busy ? "Creating…" : create.uncertain ? "Retry same submission" : "Create Account"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success modal — rendered outside the card, covers full viewport */}
      {savedStaff && (
        <AccountCreatedModal
          staff={savedStaff}
          onCreateAnother={handleCreateAnother}
          onViewAccounts={handleViewAccounts}
        />
      )}
    </>
  );
}
