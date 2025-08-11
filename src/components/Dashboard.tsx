// src/components/Dashboard.tsx

import React, { useState, useMemo } from 'react';
import type { Expense, PieData } from '../types';
import ExpenseChart from './ExpenseChart';
import AnalysisChart from './AnalysisChart';
import styles from '../App.module.css';

// --- User-Specific Constants ---
const CATEGORIES = ["C Card", "Dada", "Didi", "EMI", "Home", "Son", "Wife", "Personal", "SIP", "Miscellaneous"];
const MODES = ["Debit", "Credit"];
const MODE_MAP: { [key: string]: string[] } = {
    "Debit": ["Cash", "Debit C"],
    "Credit": ["AXIS", "HDFC", "Indusind"]
};

// --- Helper Functions ---
const getMonthName = (monthNumber: number): string => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][monthNumber - 1];

// --- Component Definition ---
interface DashboardProps {
    onAdd: () => void;
    onView: (filter?: string | null) => void;
    allExpenses: Expense[];
    year: number;
    setYear: (year: number) => void;
    month: number;
    setMonth: (month: number) => void;
    headFilter: string;
    setHeadFilter: (head: string) => void;
    modeFilter: string;
    setModeFilter: (mode: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onAdd, onView, allExpenses, year, setYear, month, setMonth, headFilter, setHeadFilter, modeFilter, setModeFilter }) => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const availableYears = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = currentYear - 5; i <= currentYear + 5; i++) {
            years.push(i);
        }
        return years.sort((a,b) => b - a);
    }, []);

    const filteredExpenses = useMemo(() => {
        return allExpenses.filter(e => {
            if (!e.date || typeof e.date !== 'string') return false;
            const [y, m] = e.date.split('-').map(Number);
            const yearMatch = y === year;
            const monthMatch = m === month;
            const headMatch = headFilter === 'All' || e.head === headFilter;
            const modeMatch = modeFilter === 'All' || 
                              (modeFilter === 'Debit' && MODE_MAP.Debit.includes(e.mode)) ||
                              (modeFilter === 'Credit' && MODE_MAP.Credit.includes(e.mode));
            return monthMatch && yearMatch && headMatch && modeMatch;
        });
    }, [allExpenses, year, month, headFilter, modeFilter]);

    const pieData: PieData[] = useMemo(() => filteredExpenses.reduce((acc: PieData[], { head, amount }) => {
        const existing = acc.find(item => item.name === head);
        if (existing) existing.value += amount;
        else acc.push({ name: head, value: amount });
        return acc;
    }, []), [filteredExpenses]);

    const totalExpenses = useMemo(() => filteredExpenses.reduce((sum, e) => sum + e.amount, 0), [filteredExpenses]);

    const { analysisData, analysisMonths } = useMemo(() => {
        const monthsToAnalyze: { year: number, month: number, name: string }[] = [];
        let currentMonth = month;
        let currentYear = year;

        for (let i = 0; i < 3; i++) {
            monthsToAnalyze.push({ year: currentYear, month: currentMonth, name: getMonthName(currentMonth) });
            currentMonth--;
            if (currentMonth === 0) {
                currentMonth = 12;
                currentYear--;
            }
        }
        monthsToAnalyze.reverse();
        const monthNames = monthsToAnalyze.map(m => m.name);

        // FIX 2: Filter expenses by the selected mode before calculating analysis data.
        const expensesForAnalysis = allExpenses.filter(e => {
            const modeMatch = modeFilter === 'All' ||
                              (modeFilter === 'Debit' && MODE_MAP.Debit.includes(e.mode)) ||
                              (modeFilter === 'Credit' && MODE_MAP.Credit.includes(e.mode));
            return modeMatch;
        });

        const dataByCategory = CATEGORIES.reduce((acc, category) => {
            const monthData = monthNames.reduce((monthAcc, monthName) => {
                monthAcc[monthName] = 0;
                return monthAcc;
            }, {} as { [key: string]: number });

            acc[category] = {
                name: category,
                ...monthData
            };
            return acc;
        }, {} as { [key: string]: { name: string; [key: string]: any } });

        expensesForAnalysis.forEach(expense => {
            const [expYear, expMonth] = expense.date.split('-').map(Number);
            const monthInfo = monthsToAnalyze.find(m => m.year === expYear && m.month === expMonth);
            if (monthInfo) {
                const monthName = monthInfo.name;
                if (dataByCategory[expense.head]) {
                    dataByCategory[expense.head][monthName] += expense.amount;
                }
            }
        });
        
        const finalData = Object.values(dataByCategory).filter(catData =>
            monthNames.some(monthName => catData[monthName] > 0)
        );

        return { analysisData: finalData, analysisMonths: monthNames };
    }, [allExpenses, year, month, modeFilter]); // Add modeFilter to dependency array

    return (
        <div className={styles.dashboard}>
            <h1 className={styles.mainTitle}>My Expense Tracker</h1>
            <div className={styles.filterContainer}>
                <select value={year} onChange={e => setYear(parseInt(e.target.value))} className={styles.select}>
                    {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className={styles.select}>
                    {[...Array(12)].map((_, i) => <option key={i} value={i + 1}>{getMonthName(i + 1)}</option>)}
                </select>
                <select value={headFilter} onChange={e => setHeadFilter(e.target.value)} className={styles.select} disabled={isAnalyzing}>
                     <option value="All">All Categories</option>
                     {CATEGORIES.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                {/* FIX 1: Removed the 'disabled' prop to enable this filter in analysis mode. */}
                <select value={modeFilter} onChange={e => setModeFilter(e.target.value)} className={styles.select}>
                    <option value="All">All Modes</option>
                    {MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
            </div>
            <div className={styles.chartArea}>
                 {!isAnalyzing && pieData.length > 0 && (
                    <div className={styles.chartCenterText}>
                        <span>Total</span>
                        <span>₹{totalExpenses.toFixed(2)}</span>
                    </div>
                 )}
                 {isAnalyzing ? (
                    <AnalysisChart analysisData={analysisData} months={analysisMonths} />
                 ) : (
                    pieData.length > 0 ?
                    <div style={{ width: '100%', height: '100%' }}>
                        <ExpenseChart pieData={pieData} onView={onView} />
                    </div>
                    : <p style={{textAlign: 'center', color: '#6B7280'}}>No expenses for this period.</p>
                 )}
            </div>
            <div className={styles.actionButtonsContainer}>
                <button onClick={onAdd} className={`${styles.button} ${styles.buttonPrimary}`}>+ ADD</button>
                <button onClick={() => onView(null)} className={`${styles.button} ${styles.buttonSecondary}`}>View Data</button>
                <button onClick={() => setIsAnalyzing(!isAnalyzing)} className={`${styles.button} ${isAnalyzing ? styles.buttonActive : styles.buttonTertiary}`}>
                    {isAnalyzing ? 'Dashboard' : 'Analyze'}
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
