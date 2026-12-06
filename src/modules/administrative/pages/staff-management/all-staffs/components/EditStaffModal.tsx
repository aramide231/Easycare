import { useState } from "react";
import { ChevronLeft, User } from "lucide-react";
import type { StaffRecord } from "../data/mockStaffRecords";

type Props = {
  staff: StaffRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (staff: StaffRecord) => void;
};

const EditStaffModal = ({ staff, isOpen, onClose, onUpdate }: Props) => {
  const [formData, setFormData] = useState({
    lastName: "Doe",
    firstName: "John",
    middleName: "Ipsum",
    gender: "Male",
    registrationDate: "DD/MM/YYYY",
    designation: "Nurse",
    password: "********",
    mobileNumber: "09013976991",
    emailAddress: "johndoe@hospital.com",
    userRole: "Nurse",
    stateCountry: "Lagos, Nigeria",
  });

  const [avatarUrl, setAvatarUrl] = useState(
    staff?.dp || "/avatars/default.jpg",
  );

  if (!isOpen || !staff) return null;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChangePicture = () => {
    // TODO: Implement picture upload
    console.log("Change picture");
  };

  const handleDeletePicture = () => {
    setAvatarUrl("/avatars/default.jpg");
  };

  const handleSendPasswordReset = () => {
    console.log("Send password reset link");
    // TODO: Implement password reset
  };

  const handleDiscard = () => {
    onClose();
  };

  const handleUpdate = () => {
    // TODO: Implement update logic
    console.log("Update staff:", formData);
    onUpdate(staff);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative flex h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-gray-200 px-5 py-3">
          <button
            onClick={onClose}
            className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition hover:bg-gray-50"
          >
            <ChevronLeft size={16} />
          </button>
          <h2 className="text-lg font-bold text-gray-900">Staff Profile</h2>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Name Banner */}
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-orange-100 px-3 py-2">
            <User size={16} className="text-orange-600" />
            <span className="text-sm font-semibold text-orange-600">
              Alade Abiodun (Dental)
            </span>
          </div>

          {/* Last Edited */}
          <p className="mb-4 text-xs text-gray-600">
            <span className="font-medium">Last Edited :</span> 12th February
            2025
          </p>

          {/* Avatar Section */}
          <div className="mb-5 flex items-center gap-3">
            <div className="h-16 w-16 overflow-hidden rounded-full bg-gray-200">
              <img
                src={avatarUrl}
                alt="Staff Avatar"
                className="h-full w-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleChangePicture}
                className="rounded-lg border border-[#573FD1] bg-white px-3 py-1.5 text-xs font-medium text-[#573FD1] transition hover:bg-purple-50"
              >
                Change Picture
              </button>
              <button
                type="button"
                onClick={handleDeletePicture}
                className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
              >
                Delete Picture
              </button>
            </div>
          </div>

          {/* Form Fields - Two Column Layout */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Last Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Middle Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Middle Name
                </label>
                <input
                  type="text"
                  value={formData.middleName}
                  onChange={(e) =>
                    handleInputChange("middleName", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Gender
                </label>
                <input
                  type="text"
                  value={formData.gender}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Registration Date */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Registration Date
                </label>
                <input
                  type="text"
                  value={formData.registrationDate}
                  onChange={(e) =>
                    handleInputChange("registrationDate", e.target.value)
                  }
                  placeholder="DD/MM/YYYY"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Designation */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Designation
                </label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) =>
                    handleInputChange("designation", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* First Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Mobile Number */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={formData.mobileNumber}
                  onChange={(e) =>
                    handleInputChange("mobileNumber", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Email Address */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.emailAddress}
                  onChange={(e) =>
                    handleInputChange("emailAddress", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* User Role */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  User Role
                </label>
                <input
                  type="text"
                  value={formData.userRole}
                  onChange={(e) =>
                    handleInputChange("userRole", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* State / Country */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  State / Country
                </label>
                <input
                  type="text"
                  value={formData.stateCountry}
                  onChange={(e) =>
                    handleInputChange("stateCountry", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>

              {/* Password Reset */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Password Reset
                </label>
                <button
                  type="button"
                  onClick={handleSendPasswordReset}
                  className="w-full rounded-lg border border-gray-300 bg-purple-50 px-3 py-2 text-sm font-medium text-[#573FD1] transition hover:bg-purple-100"
                >
                  Send Password Reset Link
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 gap-3 border-t border-gray-200 px-5 py-3">
          <button
            type="button"
            onClick={handleDiscard}
            className="flex-1 rounded-lg border border-gray-300 bg-purple-50 px-4 py-2.5 text-sm font-semibold text-[#573FD1] transition hover:bg-purple-100"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleUpdate}
            className="flex-1 rounded-lg bg-[#573FD1] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditStaffModal;
