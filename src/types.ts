// src/types.ts

/**
 * Represents a single expense transaction.
 */
export interface Expense {
    id: string;
    path?: string; // FIX: Add the optional full document path
    date: string; // Stored as an ISO string (YYYY-MM-DD) for consistency
    detail: string;
    head: string;
    amount: number;
    mode: string;
}

/**
 * Defines the structure for data points used in the Pie chart.
 */
export interface PieData {
    name: string;
    value: number;
}
