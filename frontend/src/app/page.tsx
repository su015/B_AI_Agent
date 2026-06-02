"use client";

import { Activity, BarChart3, Globe, MessageSquare, Target, Trophy, Users, Zap, Search, Plus } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="min-h-screen p-8 text-white relative">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              DELTA X
            </h1>
            <p className="text-gray-400 mt-1">AI Business Growth Agent</p>
          </div>
          <div className="flex gap-4">
            <button className="glass-card px-4 py-2 rounded-lg flex items-center gap-2 text-sm text-gray-300">
              <Search className="w-4 h-4" /> Discover Leads
            </button>
            <button className="bg-white/10 hover:bg-white/20 border border-white/20 transition-all px-4 py-2 rounded-lg flex items-center gap-2 text-sm text-white font-medium">
              <Plus className="w-4 h-4" /> Import CSV
            </button>
          </div>
        </div>

        {/* Discovery Pipeline Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-400" /> Lead Pipeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard title="Businesses Found" value="1,248" icon={<Search className="w-5 h-5" />} color="text-gray-400" />
            <MetricCard title="Analyzed by AI" value="1,102" icon={<Activity className="w-5 h-5" />} color="text-purple-400" />
            <MetricCard title="No Website" value="342" icon={<Globe className="w-5 h-5" />} color="text-red-400" />
            <MetricCard title="Upgrade Needed" value="760" icon={<Zap className="w-5 h-5" />} color="text-orange-400" />
          </div>
        </div>

        {/* Outreach & Sales Overview */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-400" /> Outreach & Conversion
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <MetricCard title="Awaiting Approval" value="45" icon={<Users className="w-5 h-5" />} color="text-yellow-400" />
            <MetricCard title="Messages Sent" value="892" icon={<MessageSquare className="w-5 h-5" />} color="text-blue-400" />
            <MetricCard title="Positive Responses" value="124" icon={<BarChart3 className="w-5 h-5" />} color="text-emerald-400" />
            <MetricCard title="Clients Won" value="18" icon={<Trophy className="w-5 h-5" />} color="text-yellow-500" />
            <MetricCard title="Revenue Generated" value="$42,500" icon={<Activity className="w-5 h-5" />} color="text-green-400" />
          </div>
        </div>

        {/* Priority Leads List */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" /> High Priority Opportunities
            </h2>
            <button className="text-sm text-blue-400 hover:text-blue-300">View Approval Queue &rarr;</button>
          </div>
          
          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-sm text-gray-400">
                  <th className="p-4 font-medium">Business</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Issue</th>
                  <th className="p-4 font-medium">Priority Score</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-white/5">
                <LeadRow 
                  name="The Daily Grind Cafe" 
                  category="Cafe • Kolkata" 
                  issue="No Website" 
                  score={98} 
                  status="Pending Approval" 
                />
                <LeadRow 
                  name="Elite Fitness Studio" 
                  category="Gym • Mumbai" 
                  issue="Poor Mobile Speed" 
                  score={92} 
                  status="Pending Approval" 
                />
                <LeadRow 
                  name="Glow Beauty Lounge" 
                  category="Salon • Delhi" 
                  issue="No Booking System" 
                  score={88} 
                  status="Analyzing" 
                />
                <LeadRow 
                  name="TechWave Solutions" 
                  category="Startup • Bangalore" 
                  issue="Bad SEO Structure" 
                  score={85} 
                  status="Discovered" 
                />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="glass-card p-5 rounded-xl">
      <div className="flex justify-between items-start mb-2">
        <p className="text-gray-400 text-sm font-medium">{title}</p>
        <div className={`p-2 bg-white/5 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
      <h3 className="text-2xl font-bold">{value}</h3>
    </div>
  );
}

function LeadRow({ name, category, issue, score, status }: { name: string, category: string, issue: string, score: number, status: string }) {
  const getStatusColor = (s: string) => {
    if (s === 'Pending Approval') return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    if (s === 'Analyzing') return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
    return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
  };

  const getIssueColor = (i: string) => {
    if (i === 'No Website') return 'text-red-400';
    return 'text-orange-400';
  }

  return (
    <tr className="hover:bg-white/5 transition-colors">
      <td className="p-4 font-medium text-white">{name}</td>
      <td className="p-4 text-gray-400">{category}</td>
      <td className={`p-4 font-medium ${getIssueColor(issue)}`}>{issue}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-full bg-white/10 rounded-full h-1.5 max-w-[60px]">
            <div className="bg-gradient-to-r from-orange-400 to-red-500 h-1.5 rounded-full" style={{ width: `${score}%` }}></div>
          </div>
          <span className="text-gray-300 font-medium">{score}</span>
        </div>
      </td>
      <td className="p-4">
        <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(status)}`}>
          {status}
        </span>
      </td>
      <td className="p-4 text-right">
        {status === 'Pending Approval' ? (
          <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-xs font-medium transition-colors">
            Review Message
          </button>
        ) : (
          <button className="px-3 py-1.5 opacity-50 cursor-not-allowed bg-white/5 border border-white/5 rounded-lg text-xs font-medium">
            Waiting...
          </button>
        )}
      </td>
    </tr>
  );
}
