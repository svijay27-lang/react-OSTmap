const MermaidModal = () => (
  <div id="modal" className="hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm items-center justify-center p-4">
    <div id="modalCard" className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
        <div>
          <h2 className="text-[14px] font-semibold">Export as Mermaid</h2>
          <p className="text-[12px] text-slate-500">Paste into your Mermaid editor. Classes & link colours are included.</p>
        </div>
        <button id="modalClose" className="w-8 h-8 rounded-lg hover:bg-slate-100 grid place-items-center"><i className="fa-solid fa-xmark"></i></button>
      </div>
      <textarea id="mermaidOut" readOnly className="w-full h-[380px] p-5 font-mono text-[11.5px] leading-relaxed text-slate-700 bg-slate-50 outline-none resize-none"></textarea>
      <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-200">
        <button id="copyMermaid" className="h-9 px-4 rounded-lg bg-slate-900 text-white text-[12.5px] font-medium flex items-center gap-2"><i className="fa-regular fa-copy"></i><span>Copy code</span></button>
      </div>
    </div>
  </div>
);
export default MermaidModal;