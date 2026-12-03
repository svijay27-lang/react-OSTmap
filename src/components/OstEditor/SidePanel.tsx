const tabCls = "tab px-3 pb-2.5 pt-1 text-[12.5px] font-medium border-b-2 -mb-px";
const SidePanel = () => (
  <aside id="panel" className="w-full lg:w-[372px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:min-h-0">
    <div id="tabs" className="shrink-0 flex gap-1 px-3 pt-3 border-b border-slate-200">
      <button data-tab="experiment" className={tabCls}><i className="fa-solid fa-flask mr-1.5"></i>Experiment card</button>
      <button data-tab="inspector" className={tabCls}><i className="fa-solid fa-sliders mr-1.5"></i>Inspector</button>
      <button id="tabLog" data-tab="log" className="tab ml-auto px-2 pb-2.5 pt-1 text-[12.5px] font-medium border-b-2 -mb-px"></button>
    </div>
    <div id="panelBody" className="flex-1 lg:overflow-y-auto"></div>
  </aside>
);
export default SidePanel;