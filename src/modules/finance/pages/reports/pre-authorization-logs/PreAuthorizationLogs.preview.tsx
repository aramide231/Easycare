// TODO: Implement Pre-Authorization Logs report page
// Log of HMO/NHIS pre-authorization requests — approval status, authorized amount and validity.

import PreAuthorizationLogsLog from "./components/PreAuthorizationLogsLog";

const PreAuthorizationLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">
          Pre. Authorization Logs
        </h1>
      </div>
      <PreAuthorizationLogsLog />
    </div>
  );
};

export default PreAuthorizationLogsPreview;
