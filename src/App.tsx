import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { CelebrationProvider } from "./context/CelebrationContext";
import { TranslationProvider } from "./utils/TranslationProvider";
import { AvatarProvider } from "./context/AvatarContext";
import { MiningProvider } from "./context/MiningContext";
import RitualFaucet from "./components/RitualFaucet";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import NetworkBanner from "./components/NetworkBanner";
import DebugOverlay from "./components/DebugOverlay";
import DashboardPage from "./pages/DashboardPage";
import GenesisPage from "./pages/GenesisPage";
//import PlaceholderPage from "./pages/PlaceholderPage";
//import MeeBotStaking from "./pages/MeeBotStaking";
import EventLogPage from "./pages/EventLogPage";
import NFTGalleryPage from "./pages/NFTGalleryPage";
import MiningPage from "./pages/MiningPage";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/Dashboard";
import { RainbowKitProvider, darkTheme, getDefaultConfig } from "@rainbow-me/rainbowkit";
import { WagmiProvider, http } from "wagmi";
import { ritualChain } from "./wagmi";
import { mainnet, bsc } from 'wagmi/chains';
import "@rainbow-me/rainbowkit/styles.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider } from "./context/AppState";
import { MeeChainProvider } from "./contexts/MeeChainContext";

const config = getDefaultConfig({
  appName: 'MeeChain',
  projectId: "b0d81328f8ab0541fdede7db9ff25cb1",
  chains: [ritualChain, bsc],
  transports: {
    [ritualChain.id]: http(),
    [mainnet.id]: http(),
    [bsc.id]: http(),
  },
  ssr: false,
});

const App: React.FC = () => {
  const [showSplash, setShowSplash] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-[100] bg-meebot-bg flex flex-col items-center justify-center overflow-hidden font-sans">
        <div className="relative">
          <div className="absolute inset-0 bg-meebot-accent/20 blur-[100px] rounded-full animate-pulse"></div>
          <div className="absolute -inset-4 border-2 border-meebot-accent/30 rounded-full animate-[ping_3s_linear_infinite]"></div>
          <div className="absolute -inset-8 border border-meebot-highlight/20 rounded-full animate-[ping_4s_linear_infinite]"></div>
          <div className="relative animate-[bounce_2s_ease-in-out_infinite]">
            <img 
              src="/images/logo.png" 
              alt="MeeChain Logo" 
              className="w-48 h-48 md:w-64 md:h-64 object-contain drop-shadow-[0_0_30px_rgba(255,137,6,0.5)]"
            />
          </div>
        </div>
        <div className="mt-12 text-center">
          <h2 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-meebot-accent to-meebot-highlight animate-pulse tracking-tighter">
            MeeChain
          </h2>
          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="w-48 h-1.5 bg-meebot-surface rounded-full overflow-hidden border border-meebot-border">
              <div className="h-full bg-gradient-to-r from-meebot-accent to-meebot-highlight animate-[loading_2.5s_ease-in-out_forwards]"></div>
            </div>
            <p className="text-meebot-text-secondary text-sm font-mono tracking-widest uppercase opacity-60 animate-pulse">
              Initializing Ritual Protocol...
            </p>
          </div>
        </div>
        
        <style>{`
          @keyframes loading {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    );
  };
  
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={new QueryClient()}>
      <RainbowKitProvider 
        theme={darkTheme({
          accentColor: '#FF8906',
          accentColorForeground: 'white',
          borderRadius: 'large',
          fontStack: 'system',
          overlayBlur: 'small',
        })}
        initialChain={ritualChain}
      >
        <MeeChainProvider>
          <AppProvider>
            <MiningProvider>
              <AvatarProvider>
                <TranslationProvider>
                  <CelebrationProvider>
                    <div className="min-h-screen bg-meebot-bg text-meebot-text-primary flex flex-col font-sans selection:bg-meebot-accent selection:text-white relative overflow-x-hidden">
                      <NetworkBanner />
                      <Navbar />
                      <RitualFaucet />
                      <main className="w-full flex-grow pb-24 md:pb-8">
                        <Routes>
                          <Route path="/" element={<Navigate to="/mining" replace />} />
                          <Route path="/mining" element={<MiningPage />} />
                          <Route path="/command" element={<Dashboard />} />
                          <Route path="/dashboard" element={<DashboardPage />} />
                          <Route path="/genesis" element={<GenesisPage />} />
                          <Route path="/meebotstaking" element={<Navigate to="/mining" replace />} />
                          <Route path="/governance" element={<Navigate to="/mining" replace />} />
                          <Route path="/defi" element={<Navigate to="/mining" replace />} />

                          <Route path="/gallery" element={<NFTGalleryPage />} />
                          <Route path="/events" element={<EventLogPage />} />
                          <Route path="/admin" element={<AdminDashboard />} />
                        </Routes>
                      </main>
                      <Footer />
                      <DebugOverlay className="fixed bottom-4 right-4 z-[60]" />
                    </div>
                  </CelebrationProvider>
                </TranslationProvider>
              </AvatarProvider>
            </MiningProvider>
          </AppProvider>
        </MeeChainProvider>
      </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

export default App;
