import React, { useState, useEffect, useMemo, Fragment } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

// Import our local data and styles
import initialExpenses from './db.json';
import styles from './App.module.css';

// --- Type Definitions ---
interface Expense {
    id: string;
    date: string;
    detail: string;
    head: string;
    amount: number;
    mode: string;
}

interface PieData {
    name: string;
    value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    name: string;
    value: number;
    payload: any;
    color: string;
  }[];
}

// --- Constants & Helpers ---
const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#EF4444', '#14B8A6', '#F97316', '#6366F1', '#D946EF', '#0EA5E9', '#84CC16'];
const getMonthName = (monthNumber: number): string => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][monthNumber - 1];
const formatDate = (date: string | Date): string => new Date(date).toISOString().split('T')[0];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) { // Don't render label for very small slices
        return null;
    }

    return (
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

// --- Dynamic Dropdown Options from DB ---
const uniqueHeads = ["All", ...new Set(initialExpenses.map(item => item.head))].sort();
const uniqueModes = ["All", ...new Set(initialExpenses.map(item => item.mode))].sort();
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);


// --- Components ---

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className={styles.customTooltip}>
                <p className={styles.tooltipLabel}>{payload[0].payload.name}</p>
                {payload.map(pld => (
                    <p key={pld.color} style={{ color: pld.color }}>
                        {pld.name}: ₹{pld.value.toFixed(2)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const Dashboard: React.FC<{
    onAdd: () => void;
    onView: (filter?: string | null) => void;
    allExpenses: Expense[];
    year: number; setYear: (year: number) => void;
    month: number; setMonth: (month: number) => void;
    headFilter: string; setHeadFilter: (head: string) => void;
    modeFilter: string; setModeFilter: (mode: string) => void;
}> = ({ onAdd, onView, allExpenses, year, setYear, month, setMonth, headFilter, setHeadFilter, modeFilter, setModeFilter }) => {
    const [chartView, setChartView] = useState<'donut' | 'line'>('donut');

    const filteredExpenses = useMemo(() => {
        return allExpenses.filter(e => {
            const d = new Date(e.date);
            const monthMatch = d.getMonth() + 1 === month;
            const yearMatch = d.getFullYear() === year;
            const headMatch = headFilter === 'All' || e.head === headFilter;
            const modeMatch = modeFilter === 'All' || e.mode === modeFilter;
            return monthMatch && yearMatch && headMatch && modeMatch;
        });
    }, [allExpenses, year, month, headFilter, modeFilter]);

    const analysisData = useMemo(() => {
        const data = [];
        const heads = [...new Set(allExpenses.map(e => e.head))];
        
        const monthNames: string[] = [];
        const monthColors = ['#10B981', '#3B82F6', '#EF4444'];

        for (let i = 0; i < 3; i++) {
            const d = new Date(year, month - 1 - i, 1);
            const m = d.getMonth() + 1;
            const y = d.getFullYear();
            monthNames.push(`${getMonthName(m)} '${y.toString().slice(-2)}`);
        }
        monthNames.reverse();
        
        for (const head of heads) {
            const entry: { name: string, [key: string]: any } = { name: head };
            for (let i = 0; i < 3; i++) {
                const d = new Date(year, month - 1 - i, 1);
                const m = d.getMonth() + 1;
                const y = d.getFullYear();
                const monthKey = monthNames[2-i];
                
                const total = allExpenses
                    .filter(e => e.head === head && new Date(e.date).getFullYear() === y && new Date(e.date).getMonth() + 1 === m)
                    .reduce((sum, e) => sum + e.amount, 0);
                
                entry[monthKey] = total;
            }
            data.push(entry);
        }
        return { data, months: monthNames, colors: monthColors };
    }, [allExpenses, year, month]);

    const pieData: PieData[] = filteredExpenses.reduce((acc: PieData[], { head, amount }) => {
        const existing = acc.find(item => item.name === head);
        if (existing) existing.value += amount;
        else acc.push({ name: head, value: amount });
        return acc;
    }, []);

    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className={styles.dashboard}>
            <h1 className={styles.mainTitle}>My Expense Tracker</h1>
            
            <div className={styles.filterContainer}>
                <select value={year} onChange={e => setYear(parseInt(e.target.value))} className={styles.select}>
                    {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className={styles.select}>
                    {[...Array(12)].map((_, i) => <option key={i} value={i + 1}>{getMonthName(i + 1)}</option>)}
                </select>
                <select value={headFilter} onChange={e => setHeadFilter(e.target.value)} className={styles.select}>
                    {uniqueHeads.map(h => <option key={h} value={h}>{h === 'All' ? 'All Categories' : h}</option>)}
                </select>
                <select value={modeFilter} onChange={e => setModeFilter(e.target.value)} className={styles.select}>
                    {uniqueModes.map(m => <option key={m} value={m}>{m === 'All' ? 'All Modes' : m}</option>)}
                </select>
            </div>

            <div className={styles.chartArea}>
                {chartView === 'donut' ? (
                     <Fragment>
                         <div className={styles.chartCenterText}>
                             <span>₹{totalExpenses.toFixed(2)}</span>
                         </div>
                         <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                                 <Pie 
                                     data={pieData} 
                                     cx="50%" 
                                     cy="50%" 
                                     labelLine={false} 
                                     label={renderCustomizedLabel}
                                     innerRadius="40%" 
                                     outerRadius="85%" 
                                     fill="#8884d8" 
                                     dataKey="value" 
                                     onClick={(d) => onView(d.name)}
                                >
                                     {pieData.map((_entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className={styles.pieCell} />)}
                                 </Pie>
                                 <Legend iconType="circle" />
                             </PieChart>
                         </ResponsiveContainer>
                     </Fragment>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analysisData.data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} interval={0} fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Fragment>
                                {analysisData.months.map((monthKey, index) => (
                                    <Line key={monthKey} type="monotone" dataKey={monthKey} stroke={analysisData.colors[index]} strokeWidth={2} activeDot={{ r: 8 }} />
                                ))}
                            </Fragment>
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
            
            <div className={styles.actionButtonsContainer}>
                <button onClick={onAdd} className={`${styles.button} ${styles.buttonPrimary}`}>+ADD</button>
                <button onClick={() => onView(null)} className={`${styles.button} ${styles.buttonSecondary}`}>View Data</button>
                <button onClick={() => setChartView(v => v === 'donut' ? 'line' : 'donut')} className={`${styles.button} ${styles.buttonTertiary}`}>
                    {chartView === 'donut' ? 'Analyze' : 'Summary'}
                </button>
            </div>
        </div>
    );
};

const AddExpenseModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (expense: Expense) => void;
    expenseToEdit: Expense | null;
}> = ({ isOpen, onClose, onSave, expenseToEdit }) => {
    const [date, setDate] = useState('');
    const [detail, setDetail] = useState('');
    const [head, setHead] = useState('Personal');
    const [amount, setAmount] = useState('');
    const [mode, setMode] = useState('Cash');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    
    useEffect(() => {
        if (isOpen) {
            if (expenseToEdit) {
                setDate(formatDate(expenseToEdit.date));
                setDetail(expenseToEdit.detail);
                setHead(expenseToEdit.head);
                setAmount(String(expenseToEdit.amount));
                setMode(expenseToEdit.mode);
            } else {
                 setDate(formatDate(new Date()));
                 setDetail(''); setHead('Personal'); setAmount(''); setMode('Cash');
            }
            setErrors({}); // Clear errors when modal opens
        }
    }, [expenseToEdit, isOpen]);

    if (!isOpen) return null;

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!date) newErrors.date = "Please select a valid date.";
        if (!detail.trim()) newErrors.detail = "Please enter the expense details.";
        if (!amount || parseFloat(amount) <= 0) newErrors.amount = "Please enter a valid amount.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) {
            return;
        }
        onSave({ id: expenseToEdit ? expenseToEdit.id : Date.now().toString(), date, detail, head, amount: parseFloat(amount), mode });
        onClose();
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>{expenseToEdit ? 'Edit Expense' : 'Add New Expense'}</h2>
                    <button onClick={onClose} className={styles.closeButton}>&times;</button>
                </div>
                <div className={styles.form}>
                    <div className={styles.formGroup}>
                        <label>Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className={`${styles.input} ${errors.date ? styles.inputError : ''}`}/>
                        {errors.date && <p className={styles.errorMessage}>{errors.date}</p>}
                    </div>
                    <div className={styles.formGroup}>
                        <label>Expense Detail</label>
                        <input type="text" placeholder="e.g., Coffee with friends" value={detail} onChange={e => setDetail(e.target.value)} className={`${styles.input} ${errors.detail ? styles.inputError : ''}`}/>
                        {errors.detail && <p className={styles.errorMessage}>{errors.detail}</p>}
                    </div>
                    <div className={styles.formGroup}>
                        <label>Category</label>
                        <select value={head} onChange={e => setHead(e.target.value)} className={styles.select}>{uniqueHeads.filter(h => h !== 'All').map(h => <option key={h} value={h}>{h}</option>)}</select>
                    </div>
                    <div className={styles.formGroup}>
                        <label>Amount (₹)</label>
                        <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} className={`${styles.input} ${errors.amount ? styles.inputError : ''}`}/>
                        {errors.amount && <p className={styles.errorMessage}>{errors.amount}</p>}
                    </div>
                    <div className={styles.formGroup}>
                        <label>Payment Mode</label>
                        <select value={mode} onChange={e => setMode(e.target.value)} className={styles.select}>{uniqueModes.filter(m => m !== 'All').map(m => <option key={m} value={m}>{m}</option>)}</select>
                    </div>
                </div>
                <div className={styles.modalActions}>
                    <button onClick={onClose} className={`${styles.button} ${styles.buttonSecondary}`}>Close</button>
                    <button onClick={handleSave} className={`${styles.button} ${styles.buttonPrimary}`}>{expenseToEdit ? 'Update' : 'Save'}</button>
                </div>
            </div>
        </div>
    );
};
        
const ViewExpensesModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    expenses: Expense[];
    filter: string | null;
    onEdit: (expense: Expense) => void;
    onDelete: (id: string) => void;
}> = ({ isOpen, onClose, expenses, filter, onEdit, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    useEffect(() => {
        if (isOpen) {
            setSearchTerm(''); // Reset search on open
        }
    }, [isOpen]);

    if (!isOpen) return null;
    
    const baseFilteredExpenses = filter ? expenses.filter(e => e.head === filter) : expenses;
    
    const searchedExpenses = baseFilteredExpenses.filter(expense => 
        expense.detail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.amount.toString().includes(searchTerm)
    );

    const total = searchedExpenses.reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modalContent} ${styles.modalLarge}`}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>Expense Details {filter && <span>({filter})</span>}</h2>
                    <button onClick={onClose} className={styles.closeButton}>&times;</button>
                </div>
                <div className={styles.viewModalSubHeader}>
                    <input 
                        type="search" 
                        placeholder="Search expenses..." 
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <div className={styles.totalBanner}>Total: ₹{total.toFixed(2)}</div>
                </div>
                <div className={styles.listContainer}>
                    <ul className={styles.expenseList}>
                        {searchedExpenses.map(expense => (
                            <li key={expense.id} className={styles.expenseListItem}>
                                <div>
                                    <p className={styles.listItemTitle}>{expense.detail}</p>
                                    <p className={styles.listItemSubtitle}>{formatDate(expense.date)} - {expense.mode}</p>
                                </div>
                                <div className={styles.listItemActions}>
                                    <p className={styles.listItemAmount}>₹{expense.amount.toFixed(2)}</p>
                                    <button onClick={() => onEdit(expense)} className={styles.iconButton}><svg xmlns="http://www.w3.org/2000/svg" className={styles.icon} viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></button>
                                    <button onClick={() => onDelete(expense.id)} className={`${styles.iconButton} ${styles.iconButtonDelete}`}><svg xmlns="http://www.w3.org/2000/svg" className={styles.icon} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default function App() {
    const [allExpenses, setAllExpenses] = useState<Expense[]>(initialExpenses);
    const [currentView, setCurrentView] = useState<'dashboard' | 'add' | 'view'>('dashboard');
    const [viewFilter, setViewFilter] = useState<string | null>(null);
    const [year, setYear] = useState<number>(new Date().getFullYear());
    const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
    const [headFilter, setHeadFilter] = useState<string>('All');
    const [modeFilter, setModeFilter] = useState<string>('All');
    const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);

    const handleAdd = () => { setExpenseToEdit(null); setCurrentView('add'); };
    const handleView = (filter: string | null = null) => { setViewFilter(filter); setCurrentView('view'); };
    const handleCloseModal = () => { setCurrentView('dashboard'); setExpenseToEdit(null); };

    const handleSaveExpense = (savedExpense: Expense) => {
        setAllExpenses(prev => {
            const existing = prev.find(e => e.id === savedExpense.id);
            if (existing) {
                return prev.map(e => e.id === savedExpense.id ? savedExpense : e);
            }
            return [...prev, savedExpense];
        });
    };
    
    const handleDeleteExpense = (id: string) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            setAllExpenses(prev => prev.filter(e => e.id !== id));
        }
    };

    return (
        <Fragment>
            <Dashboard 
                onAdd={handleAdd} 
                onView={(f) => handleView(f)} 
                allExpenses={allExpenses} 
                year={year} setYear={setYear}
                month={month} setMonth={setMonth}
                headFilter={headFilter} setHeadFilter={setHeadFilter}
                modeFilter={modeFilter} setModeFilter={setModeFilter}
            />
            <AddExpenseModal isOpen={currentView === 'add'} onClose={handleCloseModal} onSave={handleSaveExpense} expenseToEdit={expenseToEdit} />
            <ViewExpensesModal 
                isOpen={currentView === 'view'} 
                onClose={handleCloseModal} 
                expenses={allExpenses.filter(e => {
                    const d = new Date(e.date);
                    return d.getFullYear() === year && d.getMonth() + 1 === month;
                })} 
                filter={viewFilter} 
                onEdit={(exp) => {setExpenseToEdit(exp); setCurrentView('add');}} 
                onDelete={handleDeleteExpense} 
            />
        </Fragment>
    );
}
