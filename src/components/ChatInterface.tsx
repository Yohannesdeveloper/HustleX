import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAppSelector } from "../store/hooks";
import MessagesTab from "./MessagesTab";
import { FreelancerWithStatus } from "../types";
import { fetchFreelancerDirectory } from "../utils/freelancerDirectory";
import { useAuth } from "../store/hooks";
import apiService from "../services/api";
import { isClientMode } from "../utils/activeRole";
import { isAdminAccount } from "../utils/admin";
import { Sparkles, MessageCircle } from "lucide-react";

const ChatInterface: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const { user } = useAuth();
  const [sharedFreelancers, setSharedFreelancers] = useState<FreelancerWithStatus[]>([]);
  const [freelancersLoading, setFreelancersLoading] = useState(true);

  const isClient = isClientMode(user) || isAdminAccount(user);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setFreelancersLoading(true);
      try {
        if (isClient) {
          const list = await fetchFreelancerDirectory();
          if (!cancelled) setSharedFreelancers(list);
        } else {
          const clients = await apiService.getClients();
          if (!cancelled) {
            setSharedFreelancers(
              clients.map((c) => ({
                ...c,
                status: "offline" as const,
                lastActive: undefined,
              })) as unknown as FreelancerWithStatus[]
            );
          }
        }
      } catch (e) {
        console.error("Failed to preload user directory:", e);
      } finally {
        if (!cancelled) setFreelancersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isClient, user?._id, user?.currentRole]);

  return (
    <div className={`h-screen w-full flex flex-col ${darkMode ? "bg-black" : "bg-white"}`}>
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        :root {
          --cyan: #06f2f2;
          --cyan-dark: #05b8b8;
          --cyan-glow: 0 0 20px rgba(6, 242, 242, 0.3), 0 0 60px rgba(6, 242, 242, 0.1);
          --glass-bg: rgba(255, 255, 255, 0.03);
          --glass-border: rgba(6, 242, 242, 0.15);
        }
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .glass-card {
          background: var(--glass-bg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-border);
        }
        .cyan-gradient-text {
          background: linear-gradient(135deg, #06f2f2 0%, #0af 50%, #06f2f2 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dark .glass-card { background: rgba(0, 0, 0, 0.4); }
      `}</style>

      <div className="flex-1 min-h-0">
        <MessagesTab
          availableFreelancers={sharedFreelancers}
          freelancersLoading={freelancersLoading}
          isClient={isClient}
          onFreelancersLoaded={setSharedFreelancers}
        />
      </div>
    </div>
  );
};

export default ChatInterface;
