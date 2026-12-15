import DefaultersLog from "./components/DefaultersLog";

const DefaultersListPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Debtors</h1>
      </div>
      <DefaultersLog />
    </div>
  );
};

export default DefaultersListPreview;
