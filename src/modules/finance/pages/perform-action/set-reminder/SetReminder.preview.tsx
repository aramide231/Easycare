// TODO: Implement Set Reminder page
// Create payment reminders for patients with outstanding balances.
// Displays existing reminders with due date, patient, amount and status.

import SetReminderForm from "./components/SetReminderForm";
import ViewReminders from "./components/ViewReminders";

const SetReminderPreview = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Set Reminder</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <SetReminderForm />
        <ViewReminders />
      </div>
    </div>
  );
};

export default SetReminderPreview;
