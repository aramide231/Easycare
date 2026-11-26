// TODO: Implement Admission page (finance view)
// Shows admitted patients with their billing category, ward and outstanding charges.

import AdmissionLog from "./components/AdmissionLog";

const AdmissionPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Admission</h1>
      </div>
      <AdmissionLog />
    </div>
  );
};

export default AdmissionPreview;
