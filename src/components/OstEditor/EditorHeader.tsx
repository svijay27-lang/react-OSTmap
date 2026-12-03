const EditorHeader = () => (
  <header id="header" className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center gap-4 px-4">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-8 h-8 shrink-0 rounded-lg bg-slate-900 text-white grid place-items-center"><i className="fa-solid fa-diagram-project text-[13px]"></i></div>
      <div className="min-w-0">
        <h1 className="text-[13.5px] font-semibold leading-tight truncate">Goodhart-aware Opportunity Solution Tree</h1>
        <p className="text-[11px] text-slate-500 truncate">Example · Beach → AI capability · every box, arrow and field is editable</p>
      </div>
    </div>
    <div id="layerToggle" className="ml-auto hidden md:flex p-0.5 bg-slate-100 rounded-lg text-[12px] font-medium">
      <button data-layer="classic" className="px-3 py-1.5 rounded-md transition">Classic OST</button>
      <button data-layer="goodhart" className="px-3 py-1.5 rounded-md transition"><i className="fa-solid fa-triangle-exclamation text-amber-500 mr-1"></i>+ Dilution layer</button>
    </div>
    <div className="flex items-center gap-2 ml-auto md:ml-0">
      <button id="btnArchView" title="Show or hide archived boxes" className="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 flex items-center gap-1.5"></button>
      <button id="btnMermaid" className="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 flex items-center gap-1.5"><i className="fa-solid fa-code text-slate-500"></i><span className="hidden sm:inline">Export Mermaid</span></button>
      <button id="btnReset" className="h-8 px-3 rounded-lg text-[12px] font-medium text-slate-500 hover:bg-slate-100 flex items-center gap-1.5"><i className="fa-solid fa-rotate-left"></i><span className="hidden sm:inline">Reset</span></button>
    </div>
  </header>
);
export default EditorHeader;