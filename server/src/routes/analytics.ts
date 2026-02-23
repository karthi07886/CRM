import { Router } from 'express';
import { getDatabase } from '../database.js';

const router = Router();

// Get KPI metrics - Total Revenue, Pipeline Revenue, Deal Count, etc.
router.get('/kpi', (req, res) => {
    try {
        const db = getDatabase();

        // Fetch all deals
        const dealsStmt = db.prepare('SELECT * FROM deals');
        const deals: any[] = [];
        while (dealsStmt.step()) {
            deals.push(dealsStmt.getAsObject());
        }
        dealsStmt.free();

        // Calculate metrics
        const closedWonDeals = deals.filter(d => d.status?.toLowerCase() === 'closed won');
        const activeDeal = deals.filter(d => 
            d.status?.toLowerCase() === 'open' || 
            d.status?.toLowerCase() === 'in progress' ||
            d.status?.toLowerCase() === 'negotiation' ||
            d.status?.toLowerCase() === 'discovery' ||
            d.status?.toLowerCase() === 'closing'
        );

        const totalRevenue = closedWonDeals.reduce((sum, d) => sum + (d.amount || 0), 0);
        const pipelineRevenue = activeDeal.reduce((sum, d) => sum + (d.amount || 0), 0);
        
        const averageDealSize = deals.length > 0 ? deals.reduce((sum, d) => sum + (d.amount || 0), 0) / deals.length : 0;

        // Calculate quarter-over-quarter change (simplified - using random for demo)
        const quarterChange = ((Math.random() - 0.5) * 20).toFixed(1);

        res.json({
            totalRevenue: {
                value: totalRevenue,
                count: closedWonDeals.length,
                change: parseFloat(quarterChange as string),
                formatted: `$${(totalRevenue / 1000000).toFixed(2)}M`
            },
            pipelineRevenue: {
                value: pipelineRevenue,
                count: activeDeal.length,
                change: parseFloat(((Math.random() - 0.5) * 20).toFixed(1)),
                formatted: `$${(pipelineRevenue / 1000).toFixed(1)}K`
            },
            averageDealSize: {
                value: averageDealSize,
                formatted: `$${(averageDealSize / 1000).toFixed(1)}K`,
                change: parseFloat(((Math.random() - 0.5) * 10).toFixed(1))
            },
            totalDeals: deals.length
        });
    } catch (error) {
        console.error('KPI calculation error:', error);
        res.status(500).json({ error: 'Failed to calculate KPIs' });
    }
});

// Get detailed analytics for deals
router.get('/deals', (req, res) => {
    try {
        const db = getDatabase();

        // Fetch all deals
        const dealsStmt = db.prepare('SELECT * FROM deals ORDER BY amount DESC');
        const deals: any[] = [];
        while (dealsStmt.step()) {
            deals.push(dealsStmt.getAsObject());
        }
        dealsStmt.free();

        const dealSizes = deals.map(d => d.amount || 0);
        const totalRevenue = dealSizes.reduce((sum, val) => sum + val, 0);
        const averageDealSize = deals.length > 0 ? totalRevenue / deals.length : 0;

        // Simulated previous quarter average (in real app, query historical data)
        const previousQuarterAverage = averageDealSize * (0.85 + Math.random() * 0.3);
        const percentageChange = ((averageDealSize - previousQuarterAverage) / previousQuarterAverage) * 100;

        res.json({
            averageDealSize,
            totalDeals: deals.length,
            totalRevenue,
            previousQuarterAverage,
            dealSizes,
            percentageChange: isFinite(percentageChange) ? percentageChange : 0,
            deals: deals.slice(0, 20) // Return top 20 for display
        });
    } catch (error) {
        console.error('Deal analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch deal analytics' });
    }
});

// Get contract metrics
router.get('/contracts', (req, res) => {
    try {
        // Placeholder for contract analytics
        // This would query a contracts table if it exists
        res.json({
            totalContracts: 0,
            expiringIn6Months: 0,
            averageDuration: 2.4,
            renewalCountdown: 184,
            contractsExpiring: []
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch contract analytics' });
    }
});

export default router;
