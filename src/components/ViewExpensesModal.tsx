// src/components/ViewExpensesModal.tsx

import React, { useState, useEffect } from 'react';
import type { Expense } from '../types';
import styles from '../App.module.css';

const formatDateForInput = (date: string | Date): string => new Date(date).toISOString().split('T')[0];

interface ViewExpensesModalProps {
    isOpen: boolean;
    onClose: () => void;
    expenses: Expense[];
    filter: string | null;
    onEdit: (expense: Expense) => void;
    onDelete: (expense: Expense) => void;
}

const ViewExpensesModal: React.FC<ViewExpensesModalProps> = ({ isOpen, onClose, expenses, filter, onEdit, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    useEffect(() => { if (isOpen) setSearchTerm(''); }, [isOpen]);

    if (!isOpen) return null;
    
    const baseFilteredExpenses = filter ? expenses.filter(e => e.head === filter) : expenses;
    const searchedExpenses = baseFilteredExpenses.filter(expense => 
        expense.detail.toLowerCase().includes(searchTerm.toLowerCase()) || 
        expense.amount.toString().includes(searchTerm) ||
        expense.head.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const total = searchedExpenses.reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modalContent} ${styles.modalLarge}`}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>Expense Details {filter && <span>({filter})</span>}</h2>
                    <button onClick={onClose} className={styles.closeButton}>&times;</button>
                </div>
                <div className={styles.viewModalSubHeader}>
                    <input type="search" placeholder="Search by detail, amount, category..." className={styles.searchInput} value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/>
                    <div className={styles.totalBanner}>Total: ₹{total.toFixed(2)}</div>
                </div>
                <div className={styles.listContainer}>
                    {searchedExpenses.length > 0 ? (
                        <ul className={styles.expenseList}>
                            {searchedExpenses.map(expense => (
                                <li key={expense.id} className={styles.expenseListItem}>
                                    <div>
                                        <p className={styles.listItemTitle}>{expense.detail}</p>
                                        <p className={styles.listItemSubtitle}>{formatDateForInput(expense.date)} - {expense.head} ({expense.mode})</p>
                                    </div>
                                    <div className={styles.listItemActions}>
                                        <p className={styles.listItemAmount}>₹{expense.amount.toFixed(2)}</p>
                                        <button onClick={() => onEdit(expense)} className={styles.iconButton} title="Edit"><svg xmlns="http://www.w3.org/2000/svg" className={styles.icon} viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></button>
                                        <button onClick={() => onDelete(expense)} className={`${styles.iconButton} ${styles.iconButtonDelete}`} title="Delete"><svg xmlns="http://www.w3.org/2000/svg" className={styles.icon} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{textAlign: 'center', padding: '2rem', color: '#6B7280'}}>No expenses found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewExpensesModal;
