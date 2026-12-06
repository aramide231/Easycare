import { useState } from "react";
import StepIndicator from "./StepIndicator";
import PersonalInfoStep, { type PersonalInfoData } from "./PersonalInfoStep";
import DepartmentRoleStep, {
  type DepartmentRoleData,
} from "./DepartmentRoleStep";
import LoginDetailsStep, { type LoginDetailsData } from "./LoginDetailsStep";
import AccountCreatedModal from "./AccountCreatedModal";

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Personal Info" },
  { id: 2, label: "Department & Role" },
  { id: 3, label: "Login Details" },
];

const DEFAULT_PASSWORD = "Easy2025";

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
  password: "",
  confirmPassword: "",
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

function buildFullName(firstName: string, surname: string): string {
  return [firstName.trim(), surname.trim()].filter(Boolean).join(" ");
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
  const [showModal, setShowModal] = useState(false);

  // ── Handlers ──────────────────────────────────────────────────────

  function handlePersonalInfoChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  }

  function handleDepartmentChange(id: string) {
    setDeptRole({ departmentId: id, role: "" });
  }

  function handleRoleChange(role: string) {
    setDeptRole((prev) => ({ ...prev, role }));
  }

  function handleUsernameChange(value: string) {
    setLoginDetails((prev) => ({ ...prev, username: value }));
  }

  function handleNext() {
    if (currentStep === 2) {
      // Seed login details when entering step 3
      setLoginDetails({
        username: deriveUsername(personalInfo.firstName, personalInfo.surname),
        password: DEFAULT_PASSWORD,
        confirmPassword: DEFAULT_PASSWORD,
      });
    }
    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function handleBack() {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  function handleCancel() {
    setPersonalInfo(EMPTY_PERSONAL_INFO);
    setDeptRole(EMPTY_DEPT_ROLE);
    setLoginDetails(EMPTY_LOGIN);
    setCurrentStep(1);
  }

  function handleCreateAccount() {
    // Ready for API hookup — show success modal on completion
    console.log("Create account:", { personalInfo, deptRole, loginDetails });
    setShowModal(true);
  }

  function handleCreateAnother() {
    // Reset everything and start fresh
    setPersonalInfo(EMPTY_PERSONAL_INFO);
    setDeptRole(EMPTY_DEPT_ROLE);
    setLoginDetails(EMPTY_LOGIN);
    setCurrentStep(1);
    setShowModal(false);
  }

  function handleViewAccounts() {
    setShowModal(false);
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
          {/* Step content */}
          {currentStep === 1 && (
            <PersonalInfoStep
              formData={personalInfo}
              handleChange={handlePersonalInfoChange}
            />
          )}

          {currentStep === 2 && (
            <DepartmentRoleStep
              formData={deptRole}
              onDepartmentChange={handleDepartmentChange}
              onRoleChange={handleRoleChange}
            />
          )}

          {currentStep === 3 && (
            <LoginDetailsStep
              formData={loginDetails}
              onUsernameChange={handleUsernameChange}
            />
          )}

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
                className="rounded-lg bg-primary px-10 py-2.5 text-sm font-medium text-white hover:bg-primary/90"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreateAccount}
                className="rounded-lg bg-primary px-10 py-2.5 text-sm font-medium text-white hover:bg-primary/90"
              >
                Create Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success modal — rendered outside the card, covers full viewport */}
      {showModal && (
        <AccountCreatedModal
          fullName={buildFullName(personalInfo.firstName, personalInfo.surname)}
          onCreateAnother={handleCreateAnother}
          onViewAccounts={handleViewAccounts}
        />
      )}
    </>
  );
}
