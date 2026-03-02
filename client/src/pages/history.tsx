import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trash2, TerminalSquare } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useHistory } from '@/hooks/use-history';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export function History() {
  const { history, clearHistory } = useHistory();

  // Process history to group by date (YYYY-MM-DD)
  const chartData = useMemo(() => {
    if (!history.length) return [];
    
    const counts: Record<string, number> = {};
    
    // Grouping by Date string
    history.forEach(item => {
      const dateStr = format(new Date(item.timestamp), 'MMM dd');
      counts[dateStr] = (counts[dateStr] || 0) + 1;
    });

    // Convert to array and take last 14 days sorted
    return Object.entries(counts)
      .map(([date, count]) => ({ date, queries: count }))
      .reverse() // Display oldest to newest if the history comes newest first
      .slice(-14);
  }, [history]);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-display font-bold text-gradient mb-2">Historial de Consultas</h1>
          <p className="text-muted-foreground">Revisa y analiza tus ejecuciones pasadas.</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Button variant="danger" onClick={clearHistory} disabled={history.length === 0} className="gap-2">
            <Trash2 className="w-4 h-4" /> Limpiar Historial
          </Button>
        </motion.div>
      </div>

      {history.length > 0 ? (
        <>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="p-6 h-[350px]">
              <h3 className="text-lg font-display font-semibold mb-6">Consultas a lo largo del tiempo</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
                    />
                    <Bar 
                      dataKey="queries" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                      maxBarSize={50}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate="show" className="space-y-4">
            <h3 className="text-xl font-display font-semibold mt-8 mb-4">Registro de Ejecución</h3>
            {history.map((item, idx) => (
              <motion.div key={idx} variants={itemAnim}>
                <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                      <TerminalSquare className="w-4 h-4 text-primary" />
                      {format(new Date(item.timestamp), 'PPpp')}
                    </div>
                    <pre className="font-mono text-sm text-emerald-300 bg-black/30 p-3 rounded-lg overflow-x-auto scrollbar-thin whitespace-pre-wrap">
                      {item.query}
                    </pre>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="p-16 text-center mt-12 border-dashed border-2">
            <History className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-display font-bold mb-2">Sin Historial Aún</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Ejecuta algunas consultas SQL en la consola y aparecerán aquí, junto con un gráfico de actividad.
            </p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
