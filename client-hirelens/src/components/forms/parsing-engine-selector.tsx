import type React from "react";
import { RadioField } from "@/components/primitives/radio-field";
import type { ClientParserFlow } from "@/utils/validate/guards";

export const ParsingEngineSelector: React.FC<ParsingEngineSelectorProps> = ({
  parserFlow,
  onParserFlowChange,
  disabled = false,
}) => (
  <div className="my-2 flex flex-wrap items-center justify-start gap-x-3 gap-y-1">
    <span className="whitespace-nowrap font-medium text-black text-sm">
      Parsing engine
    </span>
    <RadioField
      checked={parserFlow === "pratham"}
      disabled={disabled}
      label="HireLens"
      name="parsing-engine"
      onChange={() => onParserFlowChange("pratham")}
      value="pratham"
    />
    <RadioField
      checked={parserFlow === "whitetable"}
      disabled={disabled}
      label="WhiteTable"
      name="parsing-engine"
      onChange={() => onParserFlowChange("whitetable")}
      value="whitetable"
    />
  </div>
);

export interface ParsingEngineSelectorProps {
  parserFlow: ClientParserFlow;
  onParserFlowChange: (flow: ClientParserFlow) => void;
  disabled?: boolean;
}
