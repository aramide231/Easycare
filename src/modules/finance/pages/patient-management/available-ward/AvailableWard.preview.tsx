// TODO: Implement Available Ward page (finance view)
// Overview of ward occupancy, bed availability, and per-ward billing rates.

import WardBedsLog from "./components/WardBedsLog";

const AvailableWardPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Available Ward</h1>
      </div>
      <WardBedsLog />
    </div>
  );
};

export default AvailableWardPreview;
