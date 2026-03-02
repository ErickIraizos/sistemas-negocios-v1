import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, AlertCircle, CheckCircle2, History } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useDbQuery } from '@/hooks/use-db';
import { useHistory } from '@/hooks/use-history';
import { Link } from 'wouter';

export function Console() {
  const [sql, setSql] = useState('SELECT * FROM dim_paciente LIMIT 10;');
  const queryMutation = useDbQuery();
  const { addHistory } = useHistory();

  const handleExecute = () => {
    if (!sql.trim()) return;
    queryMutation.mutate(sql, {
      onSuccess: () => {
        addHistory(sql);
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 flex flex-col h-full space-y-6">
      <div className="flex items-end justify-between">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-display font-bold text-gradient mb-2">Consola SQL</h1>
          <p className="text-muted-foreground">Escribe y ejecuta consultas SQL directamente.</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/history">
            <Button variant="outline" className="gap-2">
              <History className="w-4 h-4" /> Ver Historial
            </Button>
          </Link>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="overflow-hidden border-primary/20 shadow-[0_0_40px_-10px_rgba(59,130,246,0.15)]">
          <div className="bg-black/40 p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">consulta.sql</span>
          </div>
          
          <div className="relative">
            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              className="sql-editor w-full h-48 bg-transparent p-6 text-emerald-300 focus:outline-none resize-y text-lg leading-relaxed placeholder:text-muted-foreground/30"
              placeholder="Ingresa tu consulta SQL aquí..."
              spellCheck={false}
            />
            
            <div className="absolute bottom-4 right-4">
              <Button 
                onClick={handleExecute} 
                disabled={queryMutation.isPending || !sql.trim()}
                className="gap-2 font-bold px-6 shadow-xl"
              >
                {queryMutation.isPending ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                ) : (
                  <Play className="w-5 h-5 fill-current" />
                )}
                Ejecutar Consulta
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Results Area */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className="flex-1 min-h-[300px] flex flex-col"
      >
        {queryMutation.isError && (
          <Card className="p-6 border-destructive bg-destructive/10 text-destructive-foreground">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg mb-1">Error de Ejecución</h3>
                <p className="font-mono text-sm opacity-90">{queryMutation.error.message}</p>
              </div>
            </div>
          </Card>
        )}

        {queryMutation.isSuccess && queryMutation.data && (
          <Card className="flex-1 flex flex-col overflow-hidden bg-card/60">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold text-sm">Consulta ejecutada con éxito</span>
              </div>
              <span className="text-xs text-muted-foreground font-mono">
                {queryMutation.data.rows.length} filas devueltas
              </span>
            </div>

            <div className="flex-1 overflow-auto scrollbar-thin bg-black/10">
              {queryMutation.data.columns.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground italic">
                  Comando ejecutado con éxito (no se devolvieron filas).
                </div>
              ) : (
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="text-xs uppercase bg-white/5 text-muted-foreground sticky top-0 z-10 backdrop-blur-md">
                    <tr>
                      {queryMutation.data.columns.map(col => (
                        <th key={col} className="px-6 py-4 font-semibold">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300 font-mono">
                    {queryMutation.data.rows.map((row, i) => (
                      <tr key={i} className="hover:bg-white/[0.03] transition-colors">
                        {queryMutation.data.columns.map(col => (
                          <td key={col} className="px-6 py-3">
                            {row[col] === null ? (
                              <span className="text-muted-foreground italic opacity-50">nulo</span>
                            ) : (
                              String(row[col])
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
