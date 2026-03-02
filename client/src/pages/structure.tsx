import React, { useState } from 'react';
import { useDbStructure } from '@/hooks/use-db';
import { Card } from '@/components/ui';
import { motion } from 'framer-motion';
import { Database, TableProperties } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Structure() {
  const { data: structure, isLoading, error } = useDbStructure();
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-4xl font-display font-bold text-gradient mb-8">Estructura de la Base de Datos</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 h-screen border-white/5 animate-pulse bg-card/30" />
          <div className="md:col-span-2 space-y-4">
             {[1, 2, 3].map(i => (
              <Card key={i} className="p-12 animate-pulse bg-card/30" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto mt-8">
        <Card className="p-8 border-destructive/50 bg-destructive/10 text-center">
          <Database className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-destructive mb-2">Error al cargar la estructura</h2>
          <p className="text-muted-foreground">{error instanceof Error ? error.message : "Ocurrió un error desconocido"}</p>
        </Card>
      </div>
    );
  }

  if (!structure || structure.length === 0) {
    return (
      <div className="max-w-6xl mx-auto mt-8 text-center">
        <Card className="p-12">
          <Database className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-2xl font-bold text-white mb-2">No se encontraron tablas</h2>
          <p className="text-muted-foreground">La base de datos conectada parece estar vacía.</p>
        </Card>
      </div>
    );
  }

  const selectedTableData = structure.find(t => t.tableName === selectedTable) || structure[0];

  return (
    <div className="max-w-7xl mx-auto pb-12 h-full flex flex-col">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-display font-bold text-gradient mb-2">Explorador de Base de Datos</h1>
        <p className="text-muted-foreground">Explora tablas, esquemas y datos de tu instancia de Neon.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        {/* Sidebar for Tables */}
        <Card className="lg:col-span-1 bg-card/30 border-white/5 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-black/20">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
               <Database className="w-4 h-4" /> Tablas
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {structure.map((table) => (
              <button
                key={table.tableName}
                onClick={() => setSelectedTable(table.tableName)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all text-left",
                  selectedTable === table.tableName || (!selectedTable && structure[0].tableName === table.tableName)
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                <TableProperties className="w-4 h-4 shrink-0" />
                <span className="truncate">{table.tableName}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Table Content */}
        <div className="lg:col-span-3 space-y-6 overflow-y-auto pr-2">
          {selectedTableData && (
            <motion.div 
              key={selectedTableData.tableName}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card className="p-6 bg-card/40 border-white/5">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      <TableProperties className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-mono font-bold text-white">{selectedTableData.tableName}</h2>
                      <p className="text-sm text-muted-foreground">{selectedTableData.columns.length} columnas • {selectedTableData.sampleData.length} registros de muestra</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Schema */}
                  <section>
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Esquema</h4>
                    <div className="rounded-xl border border-white/5 bg-black/20 overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-white/5 text-xs font-bold uppercase text-muted-foreground">
                          <tr>
                            <th className="px-6 py-3">Columna</th>
                            <th className="px-6 py-3">Tipo de Dato</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono">
                          {selectedTableData.columns.map((col, i) => (
                            <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                              <td className="px-6 py-3 text-white font-semibold">{col.columnName}</td>
                              <td className="px-6 py-3 text-emerald-400">{col.dataType}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  {/* Data */}
                  <section>
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Datos (Muestra)</h4>
                    <div className="rounded-xl border border-white/5 bg-black/20 overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                          <thead className="bg-white/5 text-xs font-bold uppercase text-muted-foreground">
                            <tr>
                              {selectedTableData.sampleData.length > 0 && Object.keys(selectedTableData.sampleData[0]).map(key => (
                                <th key={key} className="px-6 py-3 font-semibold">{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-mono text-gray-300">
                            {selectedTableData.sampleData.map((row, i) => (
                              <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                                {Object.values(row).map((val: any, j) => (
                                  <td key={j} className="px-6 py-3">
                                    {val === null ? <span className="text-muted-foreground italic">null</span> : String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </section>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
