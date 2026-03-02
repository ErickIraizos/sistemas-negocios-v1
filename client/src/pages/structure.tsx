import React from 'react';
import { useDbStructure } from '@/hooks/use-db';
import { Card, Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui';
import { motion } from 'framer-motion';
import { Database, TableProperties, Fingerprint } from 'lucide-react';

export function Structure() {
  const { data: structure, isLoading, error } = useDbStructure();

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-4xl font-display font-bold text-gradient mb-8">Database Structure</h1>
        {[1, 2, 3].map(i => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-6 w-48 bg-white/10 rounded mb-4"></div>
            <div className="h-24 bg-white/5 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto mt-8">
        <Card className="p-8 border-destructive/50 bg-destructive/10 text-center">
          <Database className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-destructive mb-2">Failed to load structure</h2>
          <p className="text-muted-foreground">{error instanceof Error ? error.message : "Unknown error occurred"}</p>
        </Card>
      </div>
    );
  }

  if (!structure || structure.length === 0) {
    return (
      <div className="max-w-5xl mx-auto mt-8 text-center">
        <Card className="p-12">
          <Database className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-2xl font-bold text-white mb-2">No Tables Found</h2>
          <p className="text-muted-foreground">The connected database appears to be empty.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-display font-bold text-gradient mb-2">Database Structure</h1>
        <p className="text-muted-foreground">Explore tables, schemas, and sample data from your Neon database.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <Card className="bg-card/50">
          <Accordion type="multiple" className="w-full">
            {structure.map((table, i) => (
              <AccordionItem value={`table-${i}`} key={table.tableName} className="border-white/5 px-6">
                <AccordionTrigger className="hover:no-underline hover:bg-white/[0.02] -mx-6 px-6 rounded-lg transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <TableProperties className="w-5 h-5" />
                    </div>
                    <span className="text-lg font-mono font-semibold">{table.tableName}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-muted-foreground border border-white/10 ml-2">
                      {table.columns.length} columns
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-6 pt-4">
                    {/* Columns Section */}
                    <div>
                      <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Fingerprint className="w-4 h-4" /> Schema
                      </h4>
                      <div className="rounded-xl border border-white/10 bg-black/20 overflow-hidden">
                        <div className="overflow-x-auto scrollbar-thin">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-white/5 text-muted-foreground">
                              <tr>
                                <th className="px-6 py-3 font-semibold">Column Name</th>
                                <th className="px-6 py-3 font-semibold">Data Type</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-mono text-gray-300">
                              {table.columns.map((col, j) => (
                                <tr key={j} className="hover:bg-white/[0.02] transition-colors">
                                  <td className="px-6 py-3 font-medium text-white">{col.columnName}</td>
                                  <td className="px-6 py-3 text-emerald-400">{col.dataType}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* Sample Data Section */}
                    {table.sampleData && table.sampleData.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                          <Database className="w-4 h-4" /> Sample Data
                        </h4>
                        <div className="rounded-xl border border-white/10 bg-black/20 overflow-hidden">
                          <div className="overflow-x-auto scrollbar-thin max-h-[300px]">
                            <table className="w-full text-sm text-left whitespace-nowrap">
                              <thead className="text-xs uppercase bg-white/5 text-muted-foreground sticky top-0 backdrop-blur-md">
                                <tr>
                                  {Object.keys(table.sampleData[0]).map(key => (
                                    <th key={key} className="px-6 py-3 font-semibold">{key}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-gray-300 font-mono">
                                {table.sampleData.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
                                    {Object.values(row).map((val: any, vIdx) => (
                                      <td key={vIdx} className="px-6 py-3">
                                        {val === null ? <span className="text-muted-foreground italic">null</span> : String(val)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </motion.div>
    </div>
  );
}
