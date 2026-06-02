export default function DealsKanban() {
  return (
    <div className="p-8 h-full flex flex-col">
      <h1 className="text-3xl font-bold mb-6">Deals Pipeline</h1>
      
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
        {/* Kanban Column: Discovery */}
        <div className="min-w-[300px] w-[300px] bg-secondary/50 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Discovery</h3>
            <span className="text-xs bg-background px-2 py-0.5 rounded-full">2</span>
          </div>
          
          <div className="bg-card p-4 rounded-lg shadow-sm border border-border cursor-grab">
            <h4 className="font-medium text-sm">TechCorp Website</h4>
            <p className="text-xs text-muted-foreground mt-1">$5,000 • 20%</p>
          </div>
          <div className="bg-card p-4 rounded-lg shadow-sm border border-border cursor-grab">
            <h4 className="font-medium text-sm">Local Barber App</h4>
            <p className="text-xs text-muted-foreground mt-1">$2,500 • 10%</p>
          </div>
        </div>

        {/* Kanban Column: Proposal Sent */}
        <div className="min-w-[300px] w-[300px] bg-secondary/50 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Proposal Sent</h3>
            <span className="text-xs bg-background px-2 py-0.5 rounded-full">1</span>
          </div>
          
          <div className="bg-card p-4 rounded-lg shadow-sm border border-border cursor-grab">
            <h4 className="font-medium text-sm">Starbucks Local SEO</h4>
            <p className="text-xs text-muted-foreground mt-1">$1,200/mo • 50%</p>
          </div>
        </div>
        
        {/* Kanban Column: Closed Won */}
        <div className="min-w-[300px] w-[300px] bg-secondary/50 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Closed Won 🎉</h3>
            <span className="text-xs bg-background px-2 py-0.5 rounded-full">0</span>
          </div>
          <div className="h-full flex items-center justify-center border-2 border-dashed border-border rounded-lg text-muted-foreground text-sm">
            Drop deals here
          </div>
        </div>
      </div>
    </div>
  );
}
