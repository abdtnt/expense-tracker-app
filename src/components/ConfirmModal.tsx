// src/components/ConfirmModal.tsx

import React from 'react';
import styles from '../App.module.css';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;
    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent} style={{maxWidth: '400px'}}>
                <h2 className={styles.modalTitle}>{title}</h2>
                <p>{message}</p>
                <div className={styles.modalActions}>
                    <button onClick={onClose} className={`${styles.button} ${styles.buttonSecondary}`}>Cancel</button>
                    <button onClick={onConfirm} className={`${styles.button} ${styles.buttonPrimary}`} style={{backgroundColor: 'var(--error-color)'}}>Confirm</button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
