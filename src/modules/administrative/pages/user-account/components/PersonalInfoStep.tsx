export type PersonalInfoData = {
  firstName: string;
  surname: string;
  middleName: string;
  phoneNumber: string;
  email: string;
  gender: string;
  stateCountry: string;
};

type Props = {
  formData: PersonalInfoData;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
};

export default function PersonalInfoStep({ formData, handleChange }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* Step label — left-aligned */}
      <div>
        <p className="text-sm text-[#A5A5A5]">Step 1</p>
        <h2 className="font-semibold text-gray-900">Personal Information</h2>
      </div>

      {/* 2-column grid */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
        {/* First Name */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            maxLength={64}
            placeholder="Eg : John"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Surname */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">Surname</label>
          <input
            type="text"
            name="surname"
            maxLength={64}
            placeholder="Eg : Doe"
            value={formData.surname}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Middle Name */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">
            Middle Name
          </label>
          <input
            type="text"
            name="middleName"
            maxLength={64}
            placeholder="Eg : Chris"
            value={formData.middleName}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Phone Number — custom split: prefix | number */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">
            Phone Number
          </label>
          <div className="flex w-full items-center rounded-md border border-gray-300 text-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
            <span className="select-none whitespace-nowrap px-3 py-2 text-gray-500">
              +234
            </span>
            <span className="py-2 text-gray-300" aria-hidden="true">
              |
            </span>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Not collected"
              disabled
              value={formData.phoneNumber}
              onChange={handleChange}
              className="min-w-0 flex-1 bg-transparent py-2 pl-3 pr-4 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:outline-none"
            />
          </div>
        </div>

        {/* Email Address */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            maxLength={255}
            placeholder="Eg : johndoe@mail.com"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Gender */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">Gender</label>
          <select
            name="gender"
            disabled
            value={formData.gender}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="" disabled>
              Not collected
            </option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* State / Country — full width */}
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label className="text-sm font-medium text-gray-900">
            State / Country
          </label>
          <input
            type="text"
            name="stateCountry"
            placeholder="Not collected"
            disabled
            value={formData.stateCountry}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-[#A5A5A5] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>
    </div>
  );
}
