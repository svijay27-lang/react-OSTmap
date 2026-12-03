import { useEffect } from "react";
import EditorHeader from "@/components/OstEditor/EditorHeader";
import Canvas from "@/components/OstEditor/Canvas";
import SidePanel from "@/components/OstEditor/SidePanel";
import MermaidModal from "@/components/OstEditor/MermaidModal";
import { initEditor } from "@/lib/ostEditor";

const OstEditor = () => {
  useEffect(() => initEditor(), []);
  return (
    <div className="bg-slate-100 font-sans text-slate-800 antialiased lg:h-screen lg:overflow-hidden flex flex-col min-h-screen">
      <EditorHeader />
      <main id="main" className="flex-1 min-h-0 flex flex-col lg:flex-row">
        <Canvas />
        <SidePanel />
      </main>
      <MermaidModal />
    </div>
  );
};

export default OstEditor;