type Step = {
  id: number;
  label: string;
};

type Props = {
  currentStep: number;
  steps: Step[];
};

export default function StepIndicator({ currentStep, steps }: Props) {
  return (
    <div className="flex items-center justify-center">
      {steps.map((step, index) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;

        return (
          <div key={step.id} className="flex items-center">
            {/* Pill */}
            <div
              className={`rounded-lg px-6 py-2 text-sm font-medium ${
                isActive
                  ? "bg-primary text-white"
                  : isCompleted
                    ? "bg-primary text-white"
                    : "border border-[#A5A5A5] bg-white text-[#A5A5A5]"
              }`}
            >
              {step.id}. {step.label}
            </div>

            {/* Connector line between pills */}
            {index < steps.length - 1 && (
              <div
                className={`h-px min-w-[5rem] ${
                  currentStep > step.id ? "bg-primary/60" : "bg-[#A5A5A5]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
