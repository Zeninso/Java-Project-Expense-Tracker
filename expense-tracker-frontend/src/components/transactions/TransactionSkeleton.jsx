import React from 'react';

export default function TransactionSkeleton() {
    return (
        <div className="transaction-skeleton-list">
            {[1, 2, 3, 4, 5].map((item) => (
                <div className="transaction-skeleton-row" key={item}>
                    <div className="skeleton skeleton-icon"></div>

                    <div className="skeleton-details">
                        <div className="skeleton skeleton-title"></div>
                        <div className="skeleton skeleton-subtitle"></div>
                    </div>

                    <div className="skeleton skeleton-amount"></div>
                </div>
            ))}
        </div>
    );
}
