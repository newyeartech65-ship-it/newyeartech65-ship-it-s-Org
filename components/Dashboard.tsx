import React, { useState, useEffect } from 'react';
import { TrendUpIcon, TrendDownIcon } from './IconComponents';

interface Index {
    name: string;
    value: number;
    change: number;
    changePercent: number;
    isUp: boolean;
    startOfDay: number;
}

const IndexCard: React.FC<{ name: string; value: string; change: string; isUp: boolean }> = ({ name, value, change, isUp }) => (
    <div className="bg-slate-800 rounded-lg p-4 transition-all duration-300">
        <p className="text-sm text-slate-400">{name}</p>
        <p className="text-xl font-bold text-white transition-all duration-300">{value}</p>
        <div className={`flex items-center text-sm transition-colors duration-300 ${isUp ? 'text-green-400' : 'text-red-400'}`}>
            {isUp ? <TrendUpIcon className="w-4 h-4 mr-1" /> : <TrendDownIcon className="w-4 h-4 mr-1" />}
            <span>{change}</span>
        </div>
    </div>
);

const NewsItem: React.FC<{ headline: string; source: string }> = ({ headline, source }) => (
    <div className="border-b border-slate-700 py-3">
        <p className="text-white font-medium text-sm hover:text-green-400 cursor-pointer">{headline}</p>
        <p className="text-slate-500 text-xs mt-1">{source}</p>
    </div>
);

const initialIndices: Index[] = [
    { name: "NIFTY 50", value: 23550.75, change: 150.45, changePercent: 0.64, isUp: true, startOfDay: 23400.30 },
    { name: "SENSEX", value: 77420.10, change: 450.12, changePercent: 0.58, isUp: true, startOfDay: 76969.98 },
    { name: "BANK NIFTY", value: 50890.30, change: -120.80, changePercent: -0.24, isUp: false, startOfDay: 51011.10 },
];

const Dashboard: React.FC = () => {
    const [indices, setIndices] = useState<Index[]>(initialIndices);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setIndices(prevIndices =>
                prevIndices.map(index => {
                    const changeFactor = (Math.random() - 0.495) * 0.08; // small, slightly biased change
                    const newValue = index.value * (1 + changeFactor / 100);
                    const changeSinceStart = newValue - index.startOfDay;
                    const changePercent = (changeSinceStart / index.startOfDay) * 100;

                    return {
                        ...index,
                        value: newValue,
                        change: changeSinceStart,
                        changePercent: changePercent,
                        isUp: newValue >= index.value,
                    };
                })
            );
        }, 3000); // Update every 3 seconds

        return () => clearInterval(intervalId);
    }, []);

    return (
        <aside className="w-full md:w-80 lg:w-96 bg-slate-950/50 border-r border-slate-800 p-6 flex-shrink-0">
            <div className="flex items-center mb-8">
                <img src="https://picsum.photos/seed/GRIN/40/40" alt="GRIN logo" className="w-10 h-10 rounded-full mr-3"/>
                <h1 className="text-2xl font-bold text-white">GRIN <span className="text-green-400">AI</span></h1>
            </div>

            <h2 className="text-lg font-semibold text-slate-300 mb-4">Market Snapshot (Live)</h2>
            <div className="grid grid-cols-1 gap-4 mb-8">
                {indices.map(index => (
                    <IndexCard
                        key={index.name}
                        name={index.name}
                        value={index.value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        change={`${index.change > 0 ? '+' : ''}${index.change.toFixed(2)} (${index.changePercent.toFixed(2)}%)`}
                        isUp={index.change >= 0}
                    />
                ))}
            </div>

            <h2 className="text-lg font-semibold text-slate-300 mb-4">Market News</h2>
            <div className="space-y-2">
                <NewsItem headline="IT Sector Surges on Positive Global Cues and Rupee Depreciation" source="Economic Times" />
                <NewsItem headline="RBI Holds Repo Rate Steady Amid Inflation Concerns" source="Livemint" />
                <NewsItem headline="FMCG Stocks Gain as Monsoon Forecast Remains Strong" source="Business Standard" />
                <NewsItem headline="New Auto Policy Could Boost EV Manufacturing in India" source="Reuters" />
            </div>
        </aside>
    );
};

export default Dashboard;