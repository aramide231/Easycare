// TODO: Implement Discharge page (finance view)
// Lists recently discharged patients, final bill settlement status and receipt generation.

import DischargedPatientLog from "./components/DischargedPatientLog";

const DischargePreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Discharge</h1>
      </div>
      <DischargedPatientLog />
    </div>
  );
};

export default DischargePreview;
