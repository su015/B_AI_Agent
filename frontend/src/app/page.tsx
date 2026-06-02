export default function Dashboard() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-6">Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h3 className="text-muted-foreground text-sm font-medium">Total Leads</h3>
          <p className="text-3xl font-bold mt-2">1,248</p>
        </div>
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h3 className="text-muted-foreground text-sm font-medium">High Value</h3>
          <p className="text-3xl font-bold mt-2 text-primary">342</p>
        </div>
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h3 className="text-muted-foreground text-sm font-medium">Conversion Rate</h3>
          <p className="text-3xl font-bold mt-2">4.6%</p>
        </div>
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h3 className="text-muted-foreground text-sm font-medium">Active Deals</h3>
          <p className="text-3xl font-bold mt-2">$28,500</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 p-6 bg-card rounded-xl border border-border shadow-sm min-h-[400px]">
          <h3 className="font-semibold mb-4">Pipeline Growth</h3>
          {/* Chart placeholder */}
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            Chart Area
          </div>
        </div>
        <div className="col-span-1 p-6 bg-card rounded-xl border border-border shadow-sm">
          <h3 className="font-semibold mb-4">Pending Approvals</h3>
          <div className="space-y-4">
             <div className="p-4 rounded-lg bg-background border border-border">
               <p className="font-medium text-sm">Starbucks Local</p>
               <p className="text-xs text-muted-foreground mt-1">SEO Proposal</p>
             </div>
             <div className="p-4 rounded-lg bg-background border border-border">
               <p className="font-medium text-sm">Elite Gym</p>
               <p className="text-xs text-muted-foreground mt-1">Website Redesign</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
