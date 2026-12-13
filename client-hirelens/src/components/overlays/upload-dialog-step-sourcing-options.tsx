import type { ClientParserFlow } from "@/utils/validate/guards";
import { ParsingEngineSelector } from "../forms/parsing-engine-selector";

export interface UploadStepSourcingOptionsProps {
  showParsingEngine: boolean;
  parserFlow: ClientParserFlow;
  setParserFlow: (flow: ClientParserFlow) => void;
  isUploadingCv: boolean;
  isGrading: boolean;
}

export function UploadStepSourcingOptions({
  showParsingEngine,
  parserFlow,
  setParserFlow,
  isUploadingCv,
  isGrading,
}: UploadStepSourcingOptionsProps) {
  return (
    <div className="mx-auto mt-2 flex w-fit flex-col items-start justify-center">
      {showParsingEngine ? (
        <ParsingEngineSelector
          disabled={isUploadingCv || isGrading}
          onParserFlowChange={setParserFlow}
          parserFlow={parserFlow}
        />
      ) : null}
    </div>
  );
}
