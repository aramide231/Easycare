// TODO: Implement Service List page
// Catalogue of billable hospital services with pricing, category and active/inactive status.

import ServiceListLog from "./components/ServiceListLog";

const ServiceListPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Service List</h1>
      </div>
      <ServiceListLog />
    </div>
  );
};

export default ServiceListPreview;
