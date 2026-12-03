const toolCls = "tool w-9 h-9 rounded-lg grid place-items-center text-[14px]";
const Canvas = () => (
  <section id="viewport" className="relative flex-1 h-[70vh] lg:h-auto overflow-hidden bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px]">
    <div id="world" className="absolute left-0 top-0 origin-top-left">
      <svg id="edgesSvg" className="absolute left-0 top-0 overflow-visible pointer-events-none" width="10" height="10"><defs id="defs"></defs><g id="edgeG"></g></svg>
      <div id="labels" className="absolute left-0 top-0"></div>
      <div id="nodes" className="absolute left-0 top-0"></div>
    </div>

    <div id="toolbar" className="absolute left-3 top-3 z-20 flex flex-col gap-0.5 bg-white border border-slate-200 rounded-xl shadow-sm p-1">
      <button data-tool="select" title="Select & move (V)" className={toolCls}><i className="fa-solid fa-arrow-pointer"></i></button>
      <button data-tool="connect" title="Connect boxes (C)" className={toolCls}><i className="fa-solid fa-bezier-curve"></i></button>
      <button data-tool="add" title="Add box" className={toolCls}><i className="fa-solid fa-plus"></i></button>
      <div className="h-px bg-slate-200 my-0.5"></div>
      <button id="btnUndo" data-tool="undo" title="Undo (Ctrl+Z)" className={`${toolCls} text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed`}><i className="fa-solid fa-rotate-left"></i></button>
      <button id="btnRedo" data-tool="redo" title="Redo (Ctrl+Shift+Z)" className={`${toolCls} text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed`}><i className="fa-solid fa-rotate-right"></i></button>
      <div className="h-px bg-slate-200 my-0.5"></div>
      <button data-tool="archive" title="Archive selected box…" className={`${toolCls} text-slate-500 hover:bg-slate-100 hover:text-slate-800`}><i className="fa-solid fa-box-archive"></i></button>
      <button data-tool="delete" title="Delete selected (Del)" className={`${toolCls} text-slate-500 hover:text-rose-600`}><i className="fa-regular fa-trash-can"></i></button>
      <button data-tool="fit" title="Fit to view (F)" className={`${toolCls} text-slate-500`}><i className="fa-solid fa-expand"></i></button>
    </div>

    <div id="addMenu" className="hidden absolute left-[60px] top-3 z-30 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5"></div>

    <div id="connectBar" className="hidden absolute left-1/2 -translate-x-1/2 top-3 z-20 bg-white border border-slate-200 rounded-xl shadow-sm px-2 py-1.5 items-center gap-2 max-w-[calc(100%-120px)] overflow-x-auto">
      <span id="connectHint" className="text-[12px] font-medium text-indigo-700 whitespace-nowrap pl-1"><i className="fa-solid fa-bezier-curve mr-1"></i>Click the source box</span>
      <div className="w-px h-5 bg-slate-200"></div>
      <div id="kindChips" className="flex gap-1"></div>
      <span id="kindDesc" className="hidden xl:block text-[11px] text-slate-500 leading-tight w-[230px] shrink-0"></span>
      <button id="connectDone" className="ml-1 h-7 px-2.5 rounded-md bg-slate-900 text-white text-[11.5px] font-medium whitespace-nowrap">Done</button>
    </div>

    <div id="legend" className="absolute left-3 bottom-3 z-20 bg-white/95 backdrop-blur border border-slate-200 rounded-xl shadow-sm w-[296px]">
      <button id="legendToggle" className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold text-slate-600">
        <span className="font-mono uppercase tracking-wider text-[10px]">Legend</span><i className="fa-solid fa-chevron-down text-[10px] transition" id="legendChev"></i>
      </button>
      <div id="legendBody" className="px-3 pb-3 space-y-2.5"></div>
    </div>

    <div id="zoomCtl" className="absolute right-3 bottom-3 z-20 flex items-center bg-white border border-slate-200 rounded-xl shadow-sm p-1 text-[12px]">
      <button data-zoom="out" className="w-8 h-8 rounded-lg hover:bg-slate-100 grid place-items-center"><i className="fa-solid fa-minus text-[11px]"></i></button>
      <span id="zoomLabel" className="w-12 text-center font-mono text-[11px] text-slate-600">100%</span>
      <button data-zoom="in" className="w-8 h-8 rounded-lg hover:bg-slate-100 grid place-items-center"><i className="fa-solid fa-plus text-[11px]"></i></button>
    </div>

    <div id="hintBar" className="hidden lg:block absolute right-3 top-3 z-10 text-[10.5px] text-slate-500 bg-white/80 border border-slate-200 rounded-lg px-2.5 py-1.5">
      Drag to pan · <kbd className="font-mono">Ctrl</kbd>+scroll to zoom · double-click text to edit
    </div>
  </section>
);
export default Canvas;