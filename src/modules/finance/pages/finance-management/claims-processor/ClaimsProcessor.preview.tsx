// TODO: Implement Claims Processor page
// Manage HMO/NHIS insurance claims — submit, track approval status and process payments.

import ClaimsProcessorLog from "./components/ClaimsProcessorLog";

const ClaimsProcessorPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">
          Claims Processor
        </h1>
      </div>
      <ClaimsProcessorLog />
    </div>
  );
};

export default ClaimsProcessorPreview;
