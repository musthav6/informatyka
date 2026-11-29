import { Forms } from "../components/Forms";
import { Lens } from "../components/Lens";
import { StageExplorer } from "../components/Stages";
import { Formalizer } from "../components/Star";
import { Calc } from "./Calc";
import { MAP14, MAP15, MindMap } from "./MindMap";
import { Sorter } from "./Sorter";

/* Інтерактив, який відкривається в конспекті («Подивись, як це працює») */
export function Demo({ what }: { what: string }) {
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
