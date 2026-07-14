import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Upload, Compass, ArrowRight } from "lucide-react";
import { api } from "../api/api.js";
import MemoryCard from "../components/MemoryCard.jsx";

export default function Dashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recent, setRecent] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.getProfile(user.user_id).then(setProfile).catch(() => {});
    api.getAnalytics(user.user_id).then(setAnalytics).catch(() => {});
    api.memoryTimeline(user.user_id, 4).then(setRecent).catch(() => {});
  }, [user.user_id]);

  const sampleCount = profile?.personality?.sample_count ?? 0;
  const twinReadiness = Math.min(100, Math.round((sampleCount / 10) * 100));

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="animate-fadeInUp">
        <h1 className="font-display text-2xl">Hey {user.name?.split(" ")[0] || "there"}, meet your twin.</h1>
        <p className="text-muted text-sm mt-1">
          Here's how much PersonaTwin has learned about you so far.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <StatCard label="Twin readiness" value={`${twinReadiness}%`} accent="violet" delay={0} />
        <StatCard label="Memories stored" value={analytics?.total_memories ?? 0} accent="cyan" delay={60} />
        <StatCard label="Conversations" value={analytics?.total_conversations ?? 0} accent="amber" delay={120} />
        <StatCard
          label="Avg. confidence"
          value={analytics ? `${Math.round((analytics.avg_confidence || 0) * 100)}%` : "--"}
          accent="violet"
          delay={180}
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <ActionCard
          onClick={() => navigate("/chat")}
          Icon={MessageCircle}
          color="violet"
          title="Chat with your twin"
          desc="Talk to it and watch confidence scores update live."
          delay={240}
        />
        <ActionCard
          onClick={() => navigate("/settings")}
          Icon={Upload}
          color="cyan"
          title="Teach it more"
          desc="Upload chats, emails or docs to sharpen its style."
          delay={300}
        />
        <ActionCard
          onClick={() => navigate("/memory")}
          Icon={Compass}
          color="amber"
          title="Browse memory"
          desc="See everything stored in long-term memory."
          delay={360}
        />
      </div>

      <div className="animate-fadeInUp [animation-delay:420ms]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg">Recent memories</h2>
          <button
            onClick={() => navigate("/memory")}
            className="text-xs text-violet hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={12} />
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-muted glass rounded-xl p-6">
            No memories yet -- start a chat or upload something in Settings to begin.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {recent.map((m) => (
              <MemoryCard key={m.id} {...m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent, delay }) {
  const accents = { violet: "text-violet", cyan: "text-cyan", amber: "text-amber" };
  return (
    <div
      className="glass glass-hover rounded-xl p-5 animate-fadeInUp"
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className={`font-display text-3xl ${accents[accent]}`}>{value}</p>
      <p className="text-xs text-muted mt-1">{label}</p>
    </div>
  );
}

function ActionCard({ onClick, Icon, color, title, desc, delay }) {
  const border = { violet: "hover:border-violet/40", cyan: "hover:border-cyan/40", amber: "hover:border-amber/40" };
  const bg = { violet: "bg-violet/10 text-violet", cyan: "bg-cyan/10 text-cyan", amber: "bg-amber/10 text-amber" };
  return (
    <button
      onClick={onClick}
      className={`btn-press glass rounded-xl p-5 text-left transition-all hover:-translate-y-0.5 ${border[color]} animate-fadeInUp`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${bg[color]}`}>
        <Icon size={17} />
      </div>
      <p className="font-display">{title}</p>
      <p className="text-xs text-muted mt-1">{desc}</p>
    </button>
  );
}
