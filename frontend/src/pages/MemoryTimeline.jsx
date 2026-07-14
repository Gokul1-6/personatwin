import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { api } from "../api/api.js";
import MemoryCard from "../components/MemoryCard.jsx";

export default function MemoryTimeline({ user }) {
  const [memories, setMemories] = useState([]);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.memoryTimeline(user.user_id, 200).then((m) => {
      setMemories(m);
      setLoading(false);
    });
  }, [user.user_id]);

  async function runSearch(e) {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    const results = await api.searchMemory(user.user_id, query, 8);
    setSearchResults(results);
  }

  const shown = searchResults ?? memories;
  const filtered = filter === "all" ? shown : shown.filter((m) => m.memory_type === filter);
  const types = ["all", ...new Set(memories.map((m) => m.memory_type))];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl">Memory Timeline</h1>
        <p className="text-muted text-sm mt-1">
          Every memory is embedded and stored in Qdrant for semantic recall.
        </p>
      </div>

      <form onSubmit={runSearch} className="flex gap-3 animate-fadeInUp">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Semantic search -- try 'what do I like for breakfast'"
            className="w-full bg-surface2 border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-violet/60 transition-colors"
          />
        </div>
        <button className="btn-press bg-violet hover:bg-violet/90 px-5 py-2.5 rounded-xl text-sm font-medium shadow-glowSm hover:shadow-glow transition-all">
          Search
        </button>
        {searchResults && (
          <button
            type="button"
            onClick={() => { setSearchResults(null); setQuery(""); }}
            className="btn-press flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm border border-border text-muted hover:text-ink hover:bg-surface2 transition-colors"
          >
            <X size={13} />
            Clear
          </button>
        )}
      </form>

      <div className="flex gap-2 flex-wrap animate-fadeInUp [animation-delay:80ms]">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`btn-press text-xs px-3 py-1.5 rounded-full border transition-all ${
              filter === t ? "border-violet/50 bg-violet/15 text-violet" : "border-border text-muted hover:text-ink hover:border-muted/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading memories...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted glass rounded-xl p-6 animate-fadeIn">
          Nothing here yet. Chat with your twin or upload something in Settings.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map((m, i) => (
            <div key={m.id} style={{ animationDelay: `${i * 40}ms` }}>
              <MemoryCard {...m} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
