export default function ClientPortal() {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Welcome Back, Starbucks Local</h1>
      <p className="text-muted-foreground mb-8">View your active projects, proposals, and invoices.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Active Projects</h2>
          <div className="p-4 border border-border rounded-lg bg-background">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">SEO Optimization 2026</span>
              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">In Progress</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2.5">
              <div className="bg-primary h-2.5 rounded-full w-[45%]"></div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Next milestone: Keyword Research (Due Friday)</p>
          </div>
        </div>
        
        <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Outstanding Invoices</h2>
          <div className="p-4 border border-border rounded-lg bg-background flex justify-between items-center">
            <div>
              <p className="font-medium">INV-2026-004</p>
              <p className="text-sm text-muted-foreground">Due: Oct 15, 2026</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">$1,500.00</p>
              <button className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded mt-1">Pay Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
