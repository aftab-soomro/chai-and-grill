import { STATUS_FLOW, STATUS_LABELS } from "@/lib/constants";
import { formatTime } from "@/lib/utils";
import { BikeIcon, CheckCircleIcon, PotIcon, ReceiptIcon, XIcon } from "@/components/icons";

const STEP_ICONS = {
  RECEIVED: ReceiptIcon,
  PREPARING: PotIcon,
  OUT_FOR_DELIVERY: BikeIcon,
  DELIVERED: CheckCircleIcon,
  CANCELLED: XIcon,
};

// Visual progress: RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED,
// with the time of each step taken from the order's statusHistory.
export default function OrderStepper({ status, statusHistory }) {
  const reachedAt = Object.fromEntries(statusHistory.map((entry) => [entry.status, entry.at]));
  const cancelled = status === "CANCELLED";

  const steps = cancelled
    ? [...STATUS_FLOW.filter((step) => reachedAt[step]), "CANCELLED"]
    : STATUS_FLOW;

  return (
    <ol className={`grid ${cancelled ? "sm:grid-flow-col sm:auto-cols-fr" : "sm:grid-cols-4"}`}>
      {steps.map((step, index) => {
        const reached = Boolean(reachedAt[step]);
        const isCurrent = step === status && !cancelled && status !== "DELIVERED";
        const nextReached = index < steps.length - 1 && Boolean(reachedAt[steps[index + 1]]);
        const Icon = STEP_ICONS[step];
        const circle = cancelled && step === "CANCELLED"
          ? "bg-red-600 text-white"
          : reached
            ? "bg-grill-500 text-chai-950"
            : "bg-chai-100 text-chai-400";

        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex gap-4 pb-8 last:pb-0 sm:flex-col sm:items-center sm:pb-0 sm:text-center"
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-10 left-[19px] h-[calc(100%-2.5rem)] w-0.5 sm:top-5 sm:left-[calc(50%+1.25rem)] sm:h-0.5 sm:w-[calc(100%-2.5rem)] ${
                  nextReached
                    ? cancelled && steps[index + 1] === "CANCELLED"
                      ? "bg-red-300"
                      : "bg-grill-500"
                    : isCurrent
                      ? "connector-live"
                      : "bg-chai-100"
                }`}
              />
            )}
            <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full ${circle} ${isCurrent ? "ring-4 ring-grill-200" : ""}`}>
              <Icon className="h-5 w-5" />
              {isCurrent && <span className="absolute inset-0 animate-ping rounded-full bg-grill-400 opacity-30" aria-hidden="true" />}
            </span>
            <div className="sm:mt-3">
              <p className={`font-bold ${reached ? "text-chai-900" : "text-chai-400"}`}>{STATUS_LABELS[step]}</p>
              <p className="text-xs text-chai-500">
                {reached ? formatTime(reachedAt[step]) : "Waiting"}
                {isCurrent && <span className="sr-only"> (current step)</span>}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
