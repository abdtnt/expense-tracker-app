// src/App.tsx

import { useState, useEffect, Fragment } from 'react';

// Firebase Imports
import { initializeApp } from 'firebase/app';
import { getFirestore, collectionGroup, onSnapshot, addDoc, doc, deleteDoc, setDoc, Timestamp, query, collection } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import type { User } from 'firebase/auth';

// Import Child Components
import Dashboard from './components/Dashboard';
import AddExpenseModal from './components/AddExpenseModal';
import ViewExpensesModal from './components/ViewExpensesModal';
import ConfirmModal from './components/ConfirmModal';

// Import Types and Styles
import type { Expense } from './types';
import styles from './App.module.css';

// --- Global Variable Declarations ---
declare const __app_id: string;
declare const __firebase_config: string;
declare const __initial_auth_token: string;

// --- Firebase Initialization ---
const firebaseConfig = { 
    apiKey: "AIzaSyBM70JsAoKCNyi6QBhMuMj2iODmWoGkgw8",
    authDomain: "my-expense-tracker-app-bdfe3.firebaseapp.com",
    projectId: "my-expense-tracker-app-bdfe3",
    storageBucket: "my-expense-tracker-app-bdfe3.appspot.com",
    messagingSenderId: "150181483932",
    appId: "1:150181483932:web:3af03170a599f32cace459"
};

const finalFirebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : firebaseConfig;
const app = initializeApp(finalFirebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- Main App Component ---
export default function App() {
    // --- State Management ---
    const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentView, setCurrentView] = useState<'dashboard' | 'add' | 'view'>('dashboard');
    const [viewFilter, setViewFilter] = useState<string | null>(null);
    const [year, setYear] = useState<number>(new Date().getFullYear());
    const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
    const [headFilter, setHeadFilter] = useState<string>('All');
    const [modeFilter, setModeFilter] = useState<string>('All');
    const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
    // FIX: State should hold the full expense object to have access to its path
    const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
    // FIX: Add state for the toast message
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // --- Firebase Auth & Data Fetching Hooks ---
    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                try {
                    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                        await signInWithCustomToken(auth, __initial_auth_token);
                    } else {
                        await signInAnonymously(auth);
                    }
                } catch (error) {
                    console.error("Authentication error:", error);
                    setIsLoading(false);
                }
            }
        });
        return () => unsubscribeAuth();
    }, []);

    useEffect(() => {
        if (user) {
            const expensesQuery = query(collectionGroup(db, 'expenses'));
            
            const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
                const expensesData = snapshot.docs.map(doc => {
                    const data = doc.data();
                    const date = data.date?.toDate ? new Date(data.date.toDate()).toISOString().split('T')[0] : data.date;
                    // FIX: Ensure the returned object matches the Expense type, including the path
                    return { ...data, id: doc.id, path: doc.ref.path, date } as Expense;
                });
                setAllExpenses(expensesData);
                setIsLoading(false);
            }, (error) => {
                console.error("Firestore snapshot error:", error);
                setIsLoading(false);
            });
            return () => unsubscribe();
        } else {
            setIsLoading(true);
            setAllExpenses([]);
        }
    }, [user]);

    // FIX: Add effect to automatically hide the toast after 3 seconds
    useEffect(() => {
        if (toastMessage) {
            const timer = setTimeout(() => {
                setToastMessage(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [toastMessage]);

    // --- Event Handlers ---
    const handleAdd = () => { setExpenseToEdit(null); setCurrentView('add'); };
    const handleView = (filter: string | null = null) => { setViewFilter(filter); setCurrentView('view'); };
    const handleCloseModal = () => { setCurrentView('dashboard'); setExpenseToEdit(null); };

    const handleSaveExpense = async (expenseData: Omit<Expense, 'id' | 'path'>, id?: string) => {
        if (!user) return;
        const payload = { ...expenseData, date: Timestamp.fromDate(new Date(expenseData.date)) };
        
        // FIX: Check for expenseToEdit.path to correctly reference the document
        if (id && expenseToEdit?.path) {
            const docRef = doc(db, expenseToEdit.path);
            await setDoc(docRef, payload, { merge: true });
            setToastMessage("Expense Updated Successfully");
        } else {
            const expensesColRef = collection(db, 'users', user.uid, 'expenses');
            await addDoc(expensesColRef, payload);
            setToastMessage("Expense Updated Successfully");
        }
        // The modal is closed by the AddExpenseModal component itself after onSave is called.
        // The chart reloads automatically due to the onSnapshot listener.
    };
    
    // FIX: Handler should receive the full expense object
    const handleDeleteRequest = (expense: Expense) => { setExpenseToDelete(expense); };
    const confirmDelete = async () => {
        // FIX: Check for expenseToDelete.path to correctly reference the document
        if (user && expenseToDelete?.path) {
            const docRef = doc(db, expenseToDelete.path);
            await deleteDoc(docRef);
            setToastMessage("Expense Deleted Successfully");
        }
        setExpenseToDelete(null);
    };

    // --- Render Logic ---
    if (isLoading) {
        return <div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>;
    }

    return (
        <Fragment>
            {/* FIX: Render the toast message when it exists */}
            {toastMessage && (
                <div className={styles.toast}>
                    <svg className={styles.toastIcon} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {toastMessage}
                </div>
            )}

            <Dashboard 
                onAdd={handleAdd} 
                onView={handleView} 
                allExpenses={allExpenses} 
                year={year} setYear={setYear}
                month={month} setMonth={setMonth}
                headFilter={headFilter} setHeadFilter={setHeadFilter}
                modeFilter={modeFilter} setModeFilter={setModeFilter}
            />
            <AddExpenseModal 
                isOpen={currentView === 'add' || !!expenseToEdit} 
                onClose={() => { handleCloseModal(); setExpenseToEdit(null); }} 
                onSave={handleSaveExpense} 
                expenseToEdit={expenseToEdit}
                allExpenses={allExpenses}
            />
            <ViewExpensesModal 
                isOpen={currentView === 'view'} 
                onClose={handleCloseModal} 
                expenses={allExpenses.filter(e => {
                    const d = new Date(e.date);
                    const date = new Date(d.valueOf() + d.getTimezoneOffset() * 60 * 1000);
                    return date.getFullYear() === year && date.getMonth() + 1 === month;
                })} 
                filter={viewFilter} 
                onEdit={(exp) => { setExpenseToEdit(exp); setCurrentView('add'); }} 
                onDelete={handleDeleteRequest} 
            />
            <ConfirmModal
                isOpen={!!expenseToDelete}
                onClose={() => setExpenseToDelete(null)}
                onConfirm={confirmDelete}
                title="Confirm Deletion"
                message="Are you sure you want to delete this expense? This action cannot be undone."
            />
        </Fragment>
    );
}
