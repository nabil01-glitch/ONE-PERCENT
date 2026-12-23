import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { generateCoachBrief } from "@/lib/ai-coaching.functions";
import { Button } from "@/components/ui/button";
export function AIBriefWidget({ clientId }: { clientId?: string }) {
  const generate = useServerFn(generateCoachBrief);
  const m = useMutation({ mutationFn: generate, retry: false });
  return (
    <div className="mt-5 space-y-4">
      <Button
        variant="outline"
        className="h-auto min-h-11 w-full whitespace-normal rounded-xl"
        disabled={m.isPending}
        onClick={() => m.mutate({ data: clientId ? { clientId } : {} })}
      >
        {m.isPending
          ? "Gemini is reviewing activity…"
          : clientId
            ? "Generate Weekly AI Brief"
            : "Generate Co-Pilot Summary"}
      </Button>
      {m.isPending && (
        <p role="status" className="text-xs leading-6">
          Reviewing the last seven days. Keep this open while your brief is prepared.
        </p>
      )}
      {m.error && (
        <p role="alert" className="text-xs leading-6">
          {m.error.message}
        </p>
      )}
      {m.data && (
        <ul className="space-y-3 text-xs leading-6" aria-label="Weekly AI brief">
          <li>
            <strong>Consistency:</strong> {m.data.consistency}
          </li>
          <li>
            <strong>Travel/Adaptation Notes:</strong> {m.data.travel}
          </li>
          <li>
            <strong>Wins:</strong> {m.data.wins}
          </li>
          <li>
            <strong>Suggested 1-on-1 Focus:</strong> {m.data.focus}
          </li>
        </ul>
      )}
      <p className="text-[10px] leading-5 opacity-70">
        Gemini suggestions support your judgment, not a medical assessment. Generate again to
        include new activity.
      </p>
    </div>
  );
}
