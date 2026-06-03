"use client";

import { useState, useEffect } from "react";
import { Activity, BarChart3, Globe, MessageSquare, Target, Trophy, Users, Zap, Search, Plus, Play } from "lucide-react";

interface Contact {
  email?: string;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  linkedin?: string;
  website_form?: string;
}

interface Lead {
  id: number;
  business_name: string;
  category: string;
  website?: string;
  address?: string;
  has_website: boolean;
  website_health_score: number;
  lead_priority_score: number;
  status: string;
  generated_message?: string;
  contacts?: Contact[];
}

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    found: 0,
    analyzed: 0,
    noWebsite: 0,
    upgradeNeeded: 0,
    awaitingApproval: 0,
    messagesSent: 0,
    positiveResponses: 0,
    clientsWon: 0,
    revenue: 0,
  });

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Search Filter State
  const [searchCountry, setSearchCountry] = useState("India");
  const [searchCity, setSearchCity] = useState("Mumbai");
  const [searchLimit, setSearchLimit] = useState(15);
  
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["Map"]);

  const [isTypesOpen, setIsTypesOpen] = useState(false);
  const [isPlatformsOpen, setIsPlatformsOpen] = useState(false);

  const BUSINESS_TYPES = [
    "Restaurants", "Cafes", "Salons", "Clinics", "Gyms", "Coaching Centers",
    "Real Estate Agencies", "Hotels", "Travel Agencies", "Photographers",
    "Event Planners", "Interior Designers", "Lawyers", "Builders", 
    "Local Shops", "Startups"
  ];

  const PLATFORMS = ["Map", "Instagram", "Facebook"];

  const toggleType = (type: string) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev => prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]);
  };

  const fetchLeads = async () => {
    try {
      // We will point to the relative path assuming Nginx routes /api/ to the backend
      const res = await fetch("/api/v1/leads/");
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
        
        // Calculate dynamic stats
        let analyzed = 0;
        let noWebsite = 0;
        let upgrade = 0;
        let awaiting = 0;
        
        data.forEach((lead: Lead) => {
          if (lead.status !== "DISCOVERED") analyzed++;
          if (lead.status === "PENDING_APPROVAL") awaiting++;
          if (!lead.has_website && lead.status !== "DISCOVERED") noWebsite++;
          if (lead.has_website && lead.website_health_score < 50 && lead.status !== "DISCOVERED") upgrade++;
        });

        setStats(prev => ({
          ...prev,
          found: data.length,
          analyzed,
          noWebsite,
          upgradeNeeded: upgrade,
          awaitingApproval: awaiting,
        }));
      }
    } catch (err) {
      console.error("Failed to fetch leads", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    // Poll every 10 seconds for updates
    const interval = setInterval(fetchLeads, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleDiscover = async () => {
    setLoading(true);
    try {
      const payload = {
        business_types: selectedTypes.length > 0 ? selectedTypes : BUSINESS_TYPES,
        city: searchCity,
        country: searchCountry,
        platforms: selectedPlatforms.length > 0 ? selectedPlatforms : ["Map"],
        limit: searchLimit
      };
      
      await fetch(`/api/v1/leads/discover`, { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await fetchLeads();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const startAnalysis = async (leadId: number) => {
    try {
      await fetch(`/api/v1/leads/${leadId}/analyze`, { method: "POST" });
      // Instantly update UI to analyzing state
      setLeads(leads.map(l => l.id === leadId ? { ...l, status: "ANALYZING" } : l));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen p-8 text-white relative">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Filter Panel */}
        <div className="glass-card p-6 rounded-2xl mb-8 border border-white/10 shadow-2xl relative z-20">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" /> Lead Discovery Engine
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Country */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Country</label>
              <input 
                type="text" 
                value={searchCountry}
                onChange={(e) => setSearchCountry(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>
            
            {/* City */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">City</label>
              <input 
                type="text" 
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
              />
            </div>

            {/* Business Types (Custom Multi-Select) */}
            <div className="relative">
              <label className="block text-xs text-gray-400 mb-1">Categories (Default: All)</label>
              <div 
                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white cursor-pointer flex justify-between items-center"
                onClick={() => setIsTypesOpen(!isTypesOpen)}
              >
                <span className="truncate">{selectedTypes.length === 0 ? "All Categories" : `${selectedTypes.length} selected`}</span>
                <span>▼</span>
              </div>
              {isTypesOpen && (
                <div className="absolute top-full left-0 mt-1 w-64 max-h-60 overflow-y-auto bg-gray-900 border border-white/10 rounded-lg shadow-xl z-50 p-2">
                  {BUSINESS_TYPES.map(type => (
                    <label key={type} className="flex items-center gap-2 p-2 hover:bg-white/5 rounded cursor-pointer">
                      <input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => toggleType(type)} className="accent-blue-500" />
                      <span className="text-sm">{type}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Platforms (Custom Multi-Select) */}
            <div className="relative">
              <label className="block text-xs text-gray-400 mb-1">Platforms</label>
              <div 
                className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white cursor-pointer flex justify-between items-center"
                onClick={() => setIsPlatformsOpen(!isPlatformsOpen)}
              >
                <span className="truncate">{selectedPlatforms.length === 0 ? "Select Platform" : selectedPlatforms.join(', ')}</span>
                <span>▼</span>
              </div>
              {isPlatformsOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-gray-900 border border-white/10 rounded-lg shadow-xl z-50 p-2">
                  {PLATFORMS.map(plat => (
                    <label key={plat} className="flex items-center gap-2 p-2 hover:bg-white/5 rounded cursor-pointer">
                      <input type="checkbox" checked={selectedPlatforms.includes(plat)} onChange={() => togglePlatform(plat)} className="accent-blue-500" />
                      <span className="text-sm">{plat}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Limit & Button */}
            <div className="flex items-end gap-3">
              <div className="w-20">
                <label className="block text-xs text-gray-400 mb-1">Max</label>
                <input 
                  type="number" 
                  value={searchLimit}
                  onChange={(e) => setSearchLimit(parseInt(e.target.value) || 1)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                  min="1"
                  max="50"
                />
              </div>
              <button 
                onClick={handleDiscover}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 transition-all px-4 py-2 rounded-lg flex justify-center items-center gap-2 text-sm text-white font-semibold shadow-lg shadow-blue-500/20 h-[38px]"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
                Discover
              </button>
            </div>

          </div>
        </div>

        {/* Discovery Pipeline Overview */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-400" /> Lead Pipeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard title="Businesses Found" value={stats.found.toString()} icon={<Search className="w-5 h-5" />} color="text-gray-400" />
            <MetricCard title="Analyzed by AI" value={stats.analyzed.toString()} icon={<Activity className="w-5 h-5" />} color="text-purple-400" />
            <MetricCard title="No Website" value={stats.noWebsite.toString()} icon={<Globe className="w-5 h-5" />} color="text-red-400" />
            <MetricCard title="Upgrade Needed" value={stats.upgradeNeeded.toString()} icon={<Zap className="w-5 h-5" />} color="text-orange-400" />
          </div>
        </div>

        {/* Outreach & Sales Overview */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-400" /> Outreach & Conversion
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <MetricCard title="Awaiting Approval" value={stats.awaitingApproval.toString()} icon={<Users className="w-5 h-5" />} color="text-yellow-400" />
            <MetricCard title="Messages Sent" value={stats.messagesSent.toString()} icon={<MessageSquare className="w-5 h-5" />} color="text-blue-400" />
            <MetricCard title="Positive Responses" value={stats.positiveResponses.toString()} icon={<BarChart3 className="w-5 h-5" />} color="text-emerald-400" />
            <MetricCard title="Clients Won" value={stats.clientsWon.toString()} icon={<Trophy className="w-5 h-5" />} color="text-yellow-500" />
            <MetricCard title="Revenue Generated" value={`$${stats.revenue}`} icon={<Activity className="w-5 h-5" />} color="text-green-400" />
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
          
          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-gray-400 text-sm">
                  <th className="p-4 font-medium">Business Name</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Identified Issue</th>
                  <th className="p-4 font-medium">Priority Score</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-white/5">
                {loading && leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">Loading leads...</td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">No leads found. Click 'Discover Leads' to begin.</td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <LeadRow 
                      key={lead.id}
                      lead={lead}
                      onAnalyze={() => startAnalysis(lead.id)}
                      onReview={() => setSelectedLead(lead)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Review Modal */}
        {selectedLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="glass-card w-full max-w-2xl rounded-2xl p-6 border border-white/20 shadow-2xl relative">
              <button 
                onClick={() => setSelectedLead(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                ✕
              </button>
              
              <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-blue-400" /> 
                AI Analysis & Outreach
              </h2>
              <p className="text-gray-400 mb-6">Review the AI-generated analysis for {selectedLead.business_name}</p>

              <div className="space-y-4">
                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-200">
                    <p><strong className="text-gray-500">Website:</strong> {selectedLead.website ? <a href={selectedLead.website.startsWith('http') ? selectedLead.website : `https://${selectedLead.website}`} target="_blank" className="text-blue-400 hover:underline">{selectedLead.website}</a> : 'N/A'}</p>
                    <p><strong className="text-gray-500">Address:</strong> {selectedLead.address || 'N/A'}</p>
                    {selectedLead.contacts && selectedLead.contacts.length > 0 && selectedLead.contacts.map((contact, i) => (
                      <div key={i} className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 pt-3 border-t border-white/5">
                        {contact.phone && <p><strong className="text-gray-500">Phone:</strong> <a href={`tel:${contact.phone}`} className="hover:text-white">{contact.phone}</a></p>}
                        {contact.email && <p><strong className="text-gray-500">Email:</strong> <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a></p>}
                        {contact.whatsapp && <p><strong className="text-gray-500">WhatsApp:</strong> {contact.whatsapp}</p>}
                        {contact.instagram && <p><strong className="text-gray-500">Instagram:</strong> {contact.instagram}</p>}
                        {contact.linkedin && <p><strong className="text-gray-500">LinkedIn:</strong> {contact.linkedin}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">AI Generated Message</h3>
                  <p className="text-gray-200 whitespace-pre-wrap">{selectedLead.generated_message || "No message generated yet."}</p>
                </div>
                
                <div className="flex justify-end gap-3 mt-6">
                  <button 
                    onClick={() => setSelectedLead(null)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-purple-500/20"
                    onClick={() => {
                      alert("Message Sent! (Mock)");
                      setSelectedLead(null);
                    }}
                  >
                    Send Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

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

function LeadRow({ lead, onAnalyze, onReview }: { lead: Lead, onAnalyze: () => void, onReview: () => void }) {
  const getStatusColor = (s: string) => {
    if (s === 'PENDING_APPROVAL') return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    if (s === 'ANALYZING') return 'text-purple-400 bg-purple-400/10 border-purple-400/20';
    if (s === 'DISCOVERED') return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    return 'text-green-400 bg-green-400/10 border-green-400/20';
  };

  const getIssueText = (lead: Lead) => {
    if (lead.status === 'DISCOVERED') return 'Pending Analysis';
    if (!lead.has_website) return 'No Website';
    if (lead.website_health_score < 50) return 'Poor Website Score';
    return 'Needs Optimization';
  }

  const getIssueColor = (issue: string) => {
    if (issue === 'No Website') return 'text-red-400';
    if (issue === 'Pending Analysis') return 'text-gray-400';
    return 'text-orange-400';
  }

  const issue = getIssueText(lead);

  return (
    <tr className="hover:bg-white/5 transition-colors">
      <td className="p-4 font-medium text-white">{lead.business_name}</td>
      <td className="p-4 text-gray-400">{lead.category || 'N/A'}</td>
      <td className={`p-4 font-medium ${getIssueColor(issue)}`}>{issue}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <div className="w-full bg-white/10 rounded-full h-1.5 max-w-[60px]">
            <div className="bg-gradient-to-r from-orange-400 to-red-500 h-1.5 rounded-full" style={{ width: `${lead.lead_priority_score || 0}%` }}></div>
          </div>
          <span className="text-gray-300 font-medium">{lead.lead_priority_score || 0}</span>
        </div>
      </td>
      <td className="p-4">
        <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(lead.status)}`}>
          {lead.status.replace("_", " ")}
        </span>
      </td>
      <td className="p-4 text-right">
        {lead.status === 'PENDING_APPROVAL' ? (
          <button 
            onClick={onReview}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-xs font-medium transition-colors">
            Review Message
          </button>
        ) : lead.status === 'DISCOVERED' ? (
          <button 
            onClick={onAnalyze}
            className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 border border-blue-500/30 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ml-auto"
          >
            <Play className="w-3 h-3" /> Start Analysis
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
