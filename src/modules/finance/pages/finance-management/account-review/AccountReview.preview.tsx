// TODO: Implement Account Review page
// Displays patient account balances, outstanding payments, and review actions.

import AccountReviewLog from "./components/AccountReviewLog";

const AccountReviewPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Account Review</h1>
      </div>
      <AccountReviewLog />
    </div>
  );
};

export default AccountReviewPreview;
