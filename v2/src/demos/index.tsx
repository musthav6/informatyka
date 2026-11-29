import { Checks } from "../components/Tasks";
import { Forms } from "../components/Forms";
import { Lens } from "../components/Lens";
import { StageExplorer } from "../components/Stages";
import { Formalizer } from "../components/Star";
import type { DemoSpec } from "../lessons/types";
import { Calc } from "./Calc";
import { Formula } from "./Formula";
import { Grid } from "./Grid";
import { GSorter } from "./GSorter";
import { Keys } from "./Keys";
import { MAP14, MAP15, MindMap } from "./MindMap";
import { Sorter } from "./Sorter";

/* Інтерактив, який відкривається в конспекті («Подивись, як це працює») */
export function Demo({ what, spec }: { what: string; spec?: DemoSpec }) {
  if (spec) {
    if (spec.type === "sorter") return <GSorter groups={spec.groups} items={spec.items} />;
    if (spec.type === "check") return <Checks checks={[spec.check]} />;
    if (spec.type === "calc") return <Calc models={spec.models} />;
    if (spec.type === "keys") return <Keys items={spec.items} />;
    if (spec.type === "grid") return <Grid />;
    if (spec.type === "formula") return <Formula />;
  }
  switch (what) {
    case "lens":
      return <Lens />;
    case "route":
      return <StageExplorer />;
    case "forms":
      return <Forms bare />;
    case "formal":
      return <Formalizer />;
    case "sorter":
      return <Sorter />;
    case "mindmap":
      return <MindMap d={MAP14} />;
    case "mindmap15":
      return <MindMap d={MAP15} />;
    case "calc":
      return <Calc />;
    default:
      return null;
  }
}
