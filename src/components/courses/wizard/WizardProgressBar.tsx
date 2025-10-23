import { Check } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface WizardStep {
  id: number;
  title: string;
  icon: LucideIcon;
  isComplete: boolean;
  isAccessible: boolean;
}

interface WizardProgressBarProps {
  currentStep: number;
  steps: WizardStep[];
  onStepClick: (stepId: number) => void;
}

export function WizardProgressBar({ currentStep, steps, onStepClick }: WizardProgressBarProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCurrent = step.id === currentStep;
          const isComplete = step.isComplete;
          const isAccessible = step.isAccessible;
          const Icon = step.icon;

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <button
                  onClick={() => isAccessible && onStepClick(step.id)}
                  disabled={!isAccessible}
                  className={`
                    relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all
                    ${isCurrent 
                      ? 'border-primary bg-primary text-primary-foreground' 
                      : isComplete 
                        ? 'border-green-500 bg-green-500 text-white' 
                        : isAccessible 
                          ? 'border-muted-foreground bg-background text-muted-foreground hover:border-primary cursor-pointer'
                          : 'border-muted bg-muted text-muted-foreground cursor-not-allowed'
                    }
                  `}
                >
                  {isComplete ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </button>
                <span className={`mt-2 text-xs font-medium ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                  {step.title}
                </span>
              </div>
              
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  steps[index + 1].isComplete || currentStep > step.id 
                    ? 'bg-green-500' 
                    : 'bg-muted'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
