// components/Stepper.tsx
import { cn } from "@/lib/utils";
import { Badge } from "lucide-react";
import { number } from "zod";

const steps = [
  "Stock normal",
  "Stock faible (<=2)",
  "Rupture",
  
];

type StepperProps = {
  currentStep: number;
  
};

export function Stepper({ currentStep }: StepperProps) {
  return (
    <div className="flex flex-col gap-6">
      {steps.map((label, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;

        return (
          <div key={label} className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                  isCompleted && "bg-green-600 text-white",
                  isActive && "bg-blue-600 text-white",
                  !isActive && !isCompleted && "bg-muted text-muted-foreground"
                )}
              >
                {index + 1}
              </div>

              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "h-8 w-px",
                    isCompleted ? "bg-green-600" : "bg-muted"
                  )}
                />
              )}
            </div>

            <p
              className={cn(
                "mt-1 font-black",
                
                isActive && "font-semibold",
                isCompleted && "text-green-600"
              )}
            >
              {label}
              
            </p>
          </div>
        );
      })}
    </div>
  );
}