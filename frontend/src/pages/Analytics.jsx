import React, { useState, useEffect, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import api from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import { AreaChart as AreaIcon, BarChart2, TrendingUp, Calendar, LayoutGrid, Droplets, Activity, Zap } from 'lucide-react';

// ── Date / time formatting helpers ──────────────────────────────────────
const formatTime = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    const h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${ampm}`;
};

const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS_SHORT   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const formatDateShort = (dateStr) => {
    // dateStr is "YYYY-MM-DD" from Mongo aggregation
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
};

const formatDateWithDay = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
};

const formatFullDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return `${DAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

// ── Custom tooltip ──────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, period }) => {
    if (!active || !payload?.length) return null;

    let heading = label;
    if (period === 'daily') {
        heading = label; // already formatted "2:30 PM"
    } else {
        heading = formatFullDate(label);
    }

    return (
        <div style={{
            backgroundColor: '#0f172a',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            borderRadius: '1rem',
            padding: '0.875rem 1.125rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
        }}>
            <p style={{ color: '#94a3b8', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{heading}</p>
            {payload.map((entry, i) => (
                <p key={i} style={{ color: entry.color, fontWeight: 800, fontSize: 14 }}>
                    {entry.name}: {entry.value}{entry.name.includes('%') || entry.name.includes('Level') ? '%' : ''}
                </p>
            ))}
        </div>
    );
};

// ── Angled axis tick (prevents overlap) ─────────────────────────────────
const AngledTick = ({ x, y, payload }) => (
    <g transform={`translate(${x},${y})`}>
        <text
            x={0} y={0} dy={16}
            textAnchor="end"
            fill="#64748b"
            fontWeight={700}
            fontSize={11}
            transform="rotate(-35)"
        >
            {payload.value}
        </text>
    </g>
);

// ── Main component ──────────────────────────────────────────────────────
const Analytics = () => {
    const [activeTab, setActiveTab] = useState('daily');
    const [tanks, setTanks] = useState([]);
    const [selectedTankIndex, setSelectedTankIndex] = useState(0);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    const activeTank = tanks[selectedTankIndex];

    const fetchTanks = async () => {
        try {
            const res = await api.get('/tank');
            setTanks(res.data);
            if (res.data.length === 0) {
                setLoading(false);
            }
        } catch (err) {
            console.error('Failed to load tanks', err);
            setLoading(false);
        }
    };

    const fetchAnalytics = async (period, tankId) => {
        setLoading(true);
        try {
            const response = await api.get(`/analytics/${period}`, {
                params: { tankId }
            });

            if (period === 'daily') {
                const formatted = response.data.map(log => ({
                    time: formatTime(log.timestamp),
                    level: Math.round(log.level * 10) / 10,
                    rawTimestamp: log.timestamp,
                }));
                setData(formatted);
            } else if (period === 'weekly') {
                const formatted = response.data.map(stat => ({
                    date: stat._id,
                    dateLabel: formatDateWithDay(stat._id),
                    averageLevel: Math.round(stat.averageLevel),
                    motorRuns: stat.logsCount || 0,
                }));
                setData(formatted);
            } else {
                const formatted = response.data.map(stat => ({
                    date: stat._id,
                    dateLabel: formatDateShort(stat._id),
                    averageLevel: Math.round(stat.averageLevel),
                    motorRuns: stat.logsCount || 0,
                }));
                setData(formatted);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTanks();
    }, []);

    useEffect(() => {
        if (activeTank) {
            fetchAnalytics(activeTab, activeTank._id);
        }
    }, [activeTab, selectedTankIndex, tanks]);

    // ── Summary stats ───────────────────────────────────────────────────
    const stats = useMemo(() => {
        if (!data.length) return null;

        if (activeTab === 'daily') {
            const levels = data.map(d => d.level).filter(Boolean);
            const avg = levels.length ? Math.round(levels.reduce((a, b) => a + b, 0) / levels.length) : 0;
            const max = levels.length ? Math.round(Math.max(...levels)) : 0;
            const min = levels.length ? Math.round(Math.min(...levels)) : 0;
            return { avg, max, min, readings: data.length };
        } else {
            const levels = data.map(d => d.averageLevel).filter(Boolean);
            const runs = data.map(d => d.motorRuns || 0);
            const avg = levels.length ? Math.round(levels.reduce((a, b) => a + b, 0) / levels.length) : 0;
            const totalRuns = runs.reduce((a, b) => a + b, 0);
            return { avg, totalRuns, days: data.length };
        }
    }, [data, activeTab]);

    if (loading && tanks.length === 0) {
        return <LoadingScreen />;
    }

    // Determine how many ticks to show on X-axis based on data density
    const xTickInterval = data.length > 24 ? Math.ceil(data.length / 12) - 1
                        : data.length > 12 ? 1
                        : 0;

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h2 className="text-primary font-black uppercase tracking-widest text-xs mb-2 italic">Performance & Dynamics</h2>
                        <h1 className="text-4xl font-black text-white tracking-tight">System Intelligence</h1>
                        <p className="text-gray-400 mt-2 font-medium">Monitoring volumetric fluctuations and operational cycles.</p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex bg-surface/50 p-1.5 rounded-2xl border border-white/5 shadow-inner">
                        {['daily', 'weekly', 'monthly'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-8 py-2.5 rounded-xl text-sm font-black capitalize transition-all ${
                                    activeTab === tab 
                                    ? 'bg-primary text-white shadow-lg' 
                                    : 'text-gray-500 hover:text-white'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tank Selector Switcher */}
                {tanks.length > 1 && (
                    <div className="flex items-center gap-3 bg-surface/50 p-1.5 rounded-2xl border border-white/5 overflow-x-auto max-w-full self-start">
                        {tanks.map((tank, index) => (
                            <button
                                key={tank._id}
                                onClick={() => setSelectedTankIndex(index)}
                                className={`px-6 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
                                    selectedTankIndex === index 
                                    ? 'bg-primary text-white shadow-lg' 
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {tank.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Summary stats cards ────────────────────────────────────── */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {activeTab === 'daily' ? (
                        <>
                            <StatCard icon={<Droplets size={20} />} label="Avg Level" value={`${stats.avg}%`} color="blue" />
                            <StatCard icon={<TrendingUp size={20} />} label="Peak" value={`${stats.max}%`} color="green" />
                            <StatCard icon={<Activity size={20} />} label="Low" value={`${stats.min}%`} color="amber" />
                            <StatCard icon={<Zap size={20} />} label="Readings" value={stats.readings} color="purple" />
                        </>
                    ) : (
                        <>
                            <StatCard icon={<Droplets size={20} />} label="Avg Level" value={`${stats.avg}%`} color="blue" />
                            <StatCard icon={<Zap size={20} />} label="Total Logs" value={stats.totalRuns} color="green" />
                            <StatCard icon={<Calendar size={20} />} label="Days Tracked" value={stats.days} color="amber" />
                            <StatCard icon={<Activity size={20} />} label="Period" value={activeTab === 'weekly' ? '7 days' : '30 days'} color="purple" />
                        </>
                    )}
                </div>
            )}

            <div className="grid grid-cols-1 gap-10">
                {/* Visual Data Main Card */}
                <div className="glass rounded-[2.5rem] p-10 group transition-all hover:border-primary/20">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-2xl font-black text-white flex items-center gap-3">
                            <div className="p-3 bg-primary/20 rounded-2xl text-primary">
                                <TrendingUp size={24} />
                            </div>
                            {activeTab === 'daily' ? 'Water Level — Last 24 Hours' : `Average Level — ${activeTab === 'weekly' ? 'Last 7 Days' : 'Last 30 Days'}`}
                        </h2>
                        <div className="flex items-center gap-2 text-gray-500 font-bold text-sm">
                            <Calendar size={16} /> {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                    </div>
                    
                    <div className="h-[400px] md:h-[450px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ bottom: activeTab !== 'daily' ? 30 : 10 }}>
                                <defs>
                                    <linearGradient id="colorLevel" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                <XAxis 
                                    dataKey={activeTab === 'daily' ? 'time' : 'dateLabel'} 
                                    stroke="#475569" 
                                    tick={activeTab !== 'daily' ? <AngledTick /> : { fill: '#64748b', fontWeight: 700, fontSize: 11 }} 
                                    interval={xTickInterval}
                                    dy={activeTab === 'daily' ? 15 : 0}
                                    axisLine={false}
                                    tickLine={false}
                                    height={activeTab !== 'daily' ? 60 : 40}
                                />
                                <YAxis 
                                    stroke="#475569" 
                                    tick={{ fill: '#64748b', fontWeight: 700, fontSize: 12 }} 
                                    dx={-10} 
                                    domain={[0, 100]} 
                                    axisLine={false}
                                    tickLine={false}
                                    unit="%"
                                    width={50}
                                />
                                <Tooltip content={<CustomTooltip period={activeTab} />} />
                                <Area
                                    type="monotone"
                                    name={activeTab === 'daily' ? 'Water Level' : 'Avg Level'}
                                    dataKey={activeTab === 'daily' ? 'level' : 'averageLevel'}
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorLevel)"
                                    animationDuration={1200}
                                    dot={data.length <= 31 ? { r: 3, fill: '#3b82f6', strokeWidth: 0 } : false}
                                    activeDot={{ r: 6, fill: '#3b82f6', stroke: '#1e293b', strokeWidth: 3 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Secondary Visual Metrics */}
                {activeTab !== 'daily' && (
                    <div className="glass rounded-[2.5rem] p-10">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-3 bg-accent/20 rounded-2xl text-accent">
                                <BarChart2 size={24} />
                            </div>
                            <h2 className="text-2xl font-black text-white">
                                Log Entries per Day
                            </h2>
                        </div>
                        <div className="h-[320px] md:h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} margin={{ bottom: 30 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                    <XAxis 
                                        dataKey="dateLabel" 
                                        stroke="#475569" 
                                        tick={<AngledTick />} 
                                        interval={xTickInterval}
                                        axisLine={false}
                                        tickLine={false}
                                        height={60}
                                    />
                                    <YAxis 
                                        stroke="#475569" 
                                        tick={{ fill: '#64748b', fontWeight: 700, fontSize: 12 }} 
                                        dx={-10} 
                                        allowDecimals={false} 
                                        axisLine={false}
                                        tickLine={false}
                                        width={40}
                                    />
                                    <Tooltip content={<CustomTooltip period={activeTab} />} />
                                    <Bar 
                                        name="Log Entries" 
                                        dataKey="motorRuns" 
                                        fill="#0ea5e9" 
                                        radius={[10, 10, 4, 4]} 
                                        barSize={data.length > 20 ? 16 : 36}
                                        animationDuration={1200}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ── Stat Card sub-component ─────────────────────────────────────────────
const CARD_COLORS = {
    blue:   { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/20' },
    green:  { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    amber:  { bg: 'bg-amber-500/10',  text: 'text-amber-400',  border: 'border-amber-500/20' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
};

const StatCard = ({ icon, label, value, color = 'blue' }) => {
    const c = CARD_COLORS[color] || CARD_COLORS.blue;
    return (
        <div className={`glass rounded-2xl p-5 border ${c.border} transition-all hover:scale-[1.02]`}>
            <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-xl ${c.bg} ${c.text}`}>{icon}</div>
                <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">{label}</span>
            </div>
            <p className={`text-2xl font-black ${c.text}`}>{value}</p>
        </div>
    );
};

export default Analytics;
