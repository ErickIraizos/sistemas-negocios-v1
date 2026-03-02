import React from 'react';
import { Link, useLocation } from 'wouter';
import { useDbStatus } from '@/hooks/use-db';
import { 
  LayoutDashboard, 
  Database, 
  TerminalSquare, 
  LineChart,
  Server,
  Activity
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/structure', label: 'Estructura DB', icon: Database },
  { href: '/console', label: 'Consola SQL', icon: TerminalSquare },
  { href: '/history', label: 'Historial', icon: LineChart },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: status, isLoading } = useDbStatus();

  const isConnected = status?.connected === true;

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 hidden md:flex flex-col border-r border-white/5 bg-card/30 z-10 backdrop-blur-xl relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        
        <div className="p-6 flex items-center gap-3 relative">
          <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white">NeonData</h1>
            <p className="text-xs text-muted-foreground font-medium">Estudio de Base de Datos</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 relative">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-3">
            Menú
          </div>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group font-medium text-sm",
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_4px_20px_-4px_rgba(59,130,246,0.1)]" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-transform duration-200", 
                  isActive ? "scale-110" : "group-hover:scale-110 group-hover:text-white"
                )} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5 relative">
          <div className="glass-panel p-4 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <div className="relative flex items-center justify-center">
                {isLoading ? (
                  <div className="w-3 h-3 rounded-full border-2 border-muted-foreground border-t-transparent animate-spin" />
                ) : (
                  <>
                    <div className={cn(
                      "w-3 h-3 rounded-full relative z-10",
                      isConnected ? "bg-emerald-500" : "bg-destructive"
                    )} />
                    {isConnected && (
                      <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-75" />
                    )}
                  </>
                )}
              </div>
              <span className="font-semibold text-sm">
                {isLoading ? "Comprobando..." : isConnected ? "Conectado" : "Desconectado"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-mono truncate" title="ep-orange-sun-aiyh4lhb-pooler.c-4.us-east-1.aws.neon.tech">
              ep-orange-sun...neon.tech
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative z-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-card/50 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-primary" />
            <h1 className="font-display font-bold text-lg">NeonData</h1>
          </div>
          <div className="flex items-center gap-2">
             <Activity className={cn("w-4 h-4", isConnected ? "text-emerald-500" : "text-destructive")} />
          </div>
        </header>

        {/* Global Ambient Background */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        
        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 md:p-8 relative">
          {children}
        </main>
      </div>
    </div>
  );
}
