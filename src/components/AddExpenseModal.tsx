// src/components/AddExpenseModal.tsx

import React, { useState, useEffect } from 'react';
import type { Expense } from '../types';
import styles from '../App.module.css';

// --- User-Specific Constants ---
const CATEGORIES = ["C Card", "Dada", "Didi", "EMI", "Home", "Son", "Wife", "Personal", "SIP", "Miscellaneous"];
const PAYMENT_MODES = ["Cash", "Debit C", "AXIS", "HDFC", "Indusind"];

const formatDateForInput = (date: string | Date): string => new Date(date).toISOString().split('T')[0];

interface AddExpenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (expense: Omit<Expense, 'id'>, id?: string) => void;
    expenseToEdit: Expense | null;
    allExpenses: Expense[]; // Kept for consistency, though not used for dropdowns anymore
}

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, onSave, expenseToEdit }) => {
    const [date, setDate] = useState('');
    const [detail, setDetail] = useState('');
    const [head, setHead] = useState(CATEGORIES[0]);
    const [amount, setAmount] = useState('');
    const [mode, setMode] = useState(PAYMENT_MODES[0]);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    
    useEffect(() => {
        if (isOpen) {
            if (expenseToEdit) {
                setDate(formatDateForInput(expenseToEdit.date));
                setDetail(expenseToEdit.detail);
                setHead(expenseToEdit.head);
                setAmount(String(expenseToEdit.amount));
                setMode(expenseToEdit.mode);
            } else {
                 setDate(formatDateForInput(new Date())); 
                 setDetail(''); 
                 setHead(CATEGORIES[0]); 
                 setAmount(''); 
                 setMode(PAYMENT_MODES[0]);
            }
            setErrors({});
        }
    }, [expenseToEdit, isOpen]);

    if (!isOpen) return null;

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!date) newErrors.date = "Please select a valid date.";
        if (!detail.trim()) newErrors.detail = "Please enter the expense details.";
        if (!head.trim()) newErrors.head = "Please select a category.";
        if (!mode.trim()) newErrors.mode = "Please select a payment mode.";
        if (!amount || parseFloat(amount) <= 0) newErrors.amount = "Please enter a valid amount.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;
        const expenseData = { date, detail, head, amount: parseFloat(amount), mode };
        onSave(expenseData, expenseToEdit?.id);
        onClose();
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>{expenseToEdit ? 'Edit Expense' : 'Add New Expense'}</h2>
                    <button onClick={onClose} className={styles.closeButton}>&times;</button>
                </div>
                <form className={styles.form} onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <div className={styles.formGroup}><label>Date</label><input type="date" value={date} onChange={e => setDate(e.target.value)} className={`${styles.input} ${errors.date ? styles.inputError : ''}`}/>{errors.date && <p className={styles.errorMessage}>{errors.date}</p>}</div>
                    <div className={styles.formGroup}><label>Expense Detail</label><input type="text" placeholder="e.g., Coffee with friends" value={detail} onChange={e => setDetail(e.target.value)} className={`${styles.input} ${errors.detail ? styles.inputError : ''}`}/>{errors.detail && <p className={styles.errorMessage}>{errors.detail}</p>}</div>
                    
                    {/* 1. Update AddExpenseModal with dropdowns */}
                    <div className={styles.formGroup}>
                        <label>Category</label>
                        <select value={head} onChange={e => setHead(e.target.value)} className={styles.select}>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className={styles.formGroup}><label>Amount (₹)</label><input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} className={`${styles.input} ${errors.amount ? styles.inputError : ''}`}/>{errors.amount && <p className={styles.errorMessage}>{errors.amount}</p>}</div>
                    
                    <div className={styles.formGroup}>
                        <label>Payment Mode</label>
                        <select value={mode} onChange={e => setMode(e.target.value)} className={styles.select}>
                            {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className={styles.modalActions}>
                        <button type="button" onClick={onClose} className={`${styles.button} ${styles.buttonSecondary}`}>Close</button>
                        <button type="submit" className={`${styles.button} ${styles.buttonPrimary}`}>{expenseToEdit ? 'Update' : 'Save'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddExpenseModal;
