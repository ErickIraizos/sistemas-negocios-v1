import React from 'react';
import { motion } from 'framer-motion';
import { Users, Server, DatabaseZap, Clock, ArrowRight } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useDbStatus, useDbStructure } from '@/hooks/use-db';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'wouter';
// Assuming the image alias is set up as requested in notes.
import referenceImage from '@assets/image_1772465740045.png';

const mockChartData = [
  { time: '00:00', queries: 120 },
  { time: '04:00', queries: 300 },
  { time: '08:00', queries: 800 },
  { time: '12:00', queries: 1200 },
  { time: '16:00', queries: 950 },
  { time: '20:00', queries: 600 },
  { time: '24:00', queries: 200 },
];

export function Dashboard() {
  const { data: status } = useDbStatus();
  const { data: structure } = useDbStructure();
  const isConnected = status?.connected === true;
  
  const totalTables = structure?.length || 0;
  const totalColumns = structure?.reduce((acc, table) => acc + table.columns.length, 0) || 0;
  const totalSampleRows = structure?.reduce((acc, table) => acc + table.sampleData.length, 0) || 0;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-display font-bold text-gradient mb-2">Vista General del Sistema</h1>
          <p className="text-muted-foreground">Monitorea la salud de tu base de datos y la actividad reciente.</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <Link href="/console">
            <Button className="gap-2">
              Nueva Consulta <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Estado", value: isConnected ? "En línea" : "Desconectado", icon: Server, color: isConnected ? "text-emerald-500" : "text-destructive", bg: isConnected ? "bg-emerald-500/10" : "bg-destructive/10" },
          { title: "Total de Tablas", value: totalTables.toString(), icon: DatabaseZap, color: "text-blue-500", bg: "bg-blue-500/10" },
          { title: "Total Columnas", value: totalColumns.toString(), icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
          { title: "Muestras de Datos", value: totalSampleRows.toString(), icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
        ].map((stat, i) => (
          <motion.div key={i} variants={item}>
            <Card className="p-6 hover:bg-white/[0.02] transition-colors border-white/5">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} border border-white/5`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <h3 className={`text-2xl font-display font-bold tracking-tight mt-1 ${stat.color === 'text-emerald-500' ? stat.color : 'text-white'}`}>
                    {stat.value}
                  </h3>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={item} initial="hidden" animate="show" className="lg:col-span-2">
          <Card className="p-6 h-[400px] flex flex-col">
            <h3 className="text-lg font-display font-semibold mb-6">Tráfico a lo largo del tiempo</h3>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="queries" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--background))', strokeWidth: 2 }}
                    fillOpacity={1} 
                    fill="url(#colorQueries)" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item} initial="hidden" animate="show">
          <Card className="h-[400px] overflow-hidden flex flex-col relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <img 
              src={referenceImage} 
              alt="Dashboard Reference" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                // Fallback to stock image if local image fails
                e.currentTarget.src = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80";
              }}
            />
            <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
              <h3 className="text-xl font-display font-bold text-white mb-2 shadow-sm">Arquitectura Objetivo</h3>
              <p className="text-sm text-gray-300">Inspirado en interfaces de datos modernas en modo oscuro.</p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
