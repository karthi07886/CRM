import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Application from '../models/Application.js';
import { getDatabase, saveDatabase } from '../database.js';

const router = express.Router();

/* ------------------------------------------------------------------ */
/*  Multer File Upload Configuration                                    */
/* ------------------------------------------------------------------ */
const UPLOAD_DIR = path.resolve(process.cwd(), 'server/uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        const ext = path.extname(file.originalname);
        cb(null, `${unique}${ext}`);
    },
});

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowed = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`File type ${ext} is not allowed`));
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
});

const uploadFields = upload.fields([
    { name: 'deploymentMappingFile', maxCount: 1 },
    { name: 'financialsFile', maxCount: 1 },
    { name: 'businessPlanFile', maxCount: 1 },
    { name: 'supportingDocumentsFile', maxCount: 1 },
]);

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
const isMongoConnected = () => mongoose.connection.readyState === 1;

function getFilePath(files: any, field: string): string | null {
    if (!files || !files[field] || !files[field][0]) return null;
    return `/uploads/${files[field][0].filename}`;
}

function validateRequired(body: Record<string, any>): string[] {
    const required: Record<string, string> = {
        // Section 1
        'section1.solutionTitle': body.solutionTitle,
        'section1.category': body.category,
        'section1.teamComposition': body.teamComposition,
        'section1.implementationReadiness': body.implementationReadiness,
        // Section 2
        'section2.mechanismOfAction': body.mechanismOfAction,
        'section2.noveltyDescription': body.noveltyDescription,
        'section2.deploymentStatus': body.deploymentStatus,
        // Section 3
        'section3.baselinePlan': body.baselinePlan,
        'section3.controlStrategy': body.controlStrategy,
        // Section 4
        'section4.totalCostOfOwnership': body.totalCostOfOwnership,
        'section4.unitCostOfImpact': body.unitCostOfImpact,
        'section4.regulatoryCompliance': body.regulatoryCompliance,
        'section4.scalability': body.scalability,
        'section4.policyAlignment': body.policyAlignment,
    };

    return Object.entries(required)
        .filter(([, val]) => !val || String(val).trim() === '')
        .map(([key]) => key);
}

/* ------------------------------------------------------------------ */
/*  POST /api/applications                                              */
/* ------------------------------------------------------------------ */
router.post('/', (req, res) => {
    uploadFields(req, res, async (err) => {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ error: `Upload error: ${err.message}` });
        } else if (err) {
            return res.status(400).json({ error: err.message });
        }

        // "comments" field is intentionally ignored throughout
        const {
            // Section 1
            solutionTitle, category, websiteUrl, teamComposition, implementationReadiness,
            // Section 2
            mechanismOfAction, noveltyDescription, targetPollutants, wasteType, deploymentStatus,
            // Section 3
            baselinePlan, controlStrategy,
            // Section 4
            totalCostOfOwnership, unitCostOfImpact, regulatoryCompliance, scalability, policyAlignment,
            // Section 5
            communityEngagement, socialLivelihoodBenefits,
            // Section 6
            priorAwards, fundingReceived, recognitions,
            // "comments" intentionally omitted
        } = req.body;

        // Required field validation
        const missing = validateRequired(req.body);
        if (missing.length > 0) {
            return res.status(400).json({ error: 'Missing required fields', missing });
        }

        // Category-specific detail: at least one must be provided
        const validCategories = ['Air Pollution', 'Water Pollution', 'Land Pollution'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({ error: `Invalid category. Must be one of: ${validCategories.join(', ')}` });
        }
        if (category === 'Land Pollution' && !wasteType) {
            return res.status(400).json({ error: 'wasteType is required for Land Pollution category' });
        }
        if ((category === 'Air Pollution' || category === 'Water Pollution') && !targetPollutants) {
            return res.status(400).json({ error: 'targetPollutants is required for Air/Water Pollution category' });
        }

        // Resolve uploaded file paths
        const files = req.files as Record<string, Express.Multer.File[]>;
        const deploymentMappingFile = getFilePath(files, 'deploymentMappingFile');
        const financialsFile = getFilePath(files, 'financialsFile');
        const businessPlanFile = getFilePath(files, 'businessPlanFile');
        const supportingDocumentsFile = getFilePath(files, 'supportingDocumentsFile');

        // ── MongoDB path ──────────────────────────────────────────────────
        if (isMongoConnected()) {
            try {
                const app = new Application({
                    section1: { solutionTitle, category, websiteUrl, teamComposition, implementationReadiness },
                    section2: { mechanismOfAction, noveltyDescription, targetPollutants, wasteType, deploymentStatus },
                    section3: { baselinePlan, controlStrategy, deploymentMappingFile },
                    section4: { totalCostOfOwnership, unitCostOfImpact, regulatoryCompliance, scalability, policyAlignment, financialsFile, businessPlanFile },
                    section5: { communityEngagement, socialLivelihoodBenefits },
                    section6: { priorAwards, fundingReceived, recognitions, supportingDocumentsFile },
                });
                await app.save();
                return res.status(201).json({ message: 'Application submitted successfully', application: app });
            } catch (e: any) {
                console.error('MongoDB save error:', e);
                return res.status(500).json({ error: 'Failed to save application (MongoDB)', details: e.message });
            }
        }

        // ── SQLite fallback ───────────────────────────────────────────────
        try {
            const db = getDatabase();
            const stmt = db.prepare(`
        INSERT INTO applications (
          solution_title, category, website_url, team_composition, implementation_readiness,
          mechanism_of_action, novelty_description, target_pollutants, waste_type, deployment_status,
          baseline_plan, control_strategy, deployment_mapping_file,
          total_cost_of_ownership, unit_cost_of_impact, regulatory_compliance, scalability, policy_alignment,
          financials_file, business_plan_file,
          community_engagement, social_livelihood_benefits,
          prior_awards, funding_received, recognitions, supporting_documents_file
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `);
            stmt.run([
                solutionTitle, category, websiteUrl || null, teamComposition, implementationReadiness,
                mechanismOfAction, noveltyDescription, targetPollutants || null, wasteType || null, deploymentStatus,
                baselinePlan, controlStrategy, deploymentMappingFile,
                totalCostOfOwnership, unitCostOfImpact, regulatoryCompliance, scalability, policyAlignment,
                financialsFile, businessPlanFile,
                communityEngagement || null, socialLivelihoodBenefits || null,
                priorAwards || null, fundingReceived || null, recognitions || null, supportingDocumentsFile,
            ]);
            stmt.free();
            saveDatabase();
            return res.status(201).json({ message: 'Application submitted successfully (Local Mode)' });
        } catch (e: any) {
            console.error('SQLite save error:', e);
            return res.status(500).json({ error: 'Failed to save application (SQLite)', details: e.message });
        }
    });
});

/* ------------------------------------------------------------------ */
/*  GET /api/applications                                               */
/* ------------------------------------------------------------------ */
router.get('/', async (_req, res) => {
    if (isMongoConnected()) {
        try {
            const apps = await Application.find().sort({ createdAt: -1 });
            return res.json(apps);
        } catch (e) {
            return res.status(500).json({ error: 'Failed to fetch applications (MongoDB)' });
        }
    }

    try {
        const db = getDatabase();
        const stmt = db.prepare('SELECT * FROM applications ORDER BY created_at DESC');
        const apps: any[] = [];
        while (stmt.step()) apps.push(stmt.getAsObject());
        stmt.free();
        // Reconstruct section-wise format from flat SQLite rows for API consistency
        const structured = apps.map((row: any) => ({
            id: row.id,
            status: row.status,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            section1: {
                solutionTitle: row.solution_title,
                category: row.category,
                websiteUrl: row.website_url,
                teamComposition: row.team_composition,
                implementationReadiness: row.implementation_readiness,
            },
            section2: {
                mechanismOfAction: row.mechanism_of_action,
                noveltyDescription: row.novelty_description,
                targetPollutants: row.target_pollutants,
                wasteType: row.waste_type,
                deploymentStatus: row.deployment_status,
            },
            section3: {
                baselinePlan: row.baseline_plan,
                controlStrategy: row.control_strategy,
                deploymentMappingFile: row.deployment_mapping_file,
            },
            section4: {
                totalCostOfOwnership: row.total_cost_of_ownership,
                unitCostOfImpact: row.unit_cost_of_impact,
                regulatoryCompliance: row.regulatory_compliance,
                scalability: row.scalability,
                policyAlignment: row.policy_alignment,
                financialsFile: row.financials_file,
                businessPlanFile: row.business_plan_file,
            },
            section5: {
                communityEngagement: row.community_engagement,
                socialLivelihoodBenefits: row.social_livelihood_benefits,
            },
            section6: {
                priorAwards: row.prior_awards,
                fundingReceived: row.funding_received,
                recognitions: row.recognitions,
                supportingDocumentsFile: row.supporting_documents_file,
            },
        }));
        return res.json(structured);
    } catch (e) {
        return res.status(500).json({ error: 'Failed to fetch applications (SQLite)' });
    }
});

/* ------------------------------------------------------------------ */
/*  GET /api/applications/:id  –  Single application                   */
/* ------------------------------------------------------------------ */
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    if (isMongoConnected()) {
        try {
            const app = await Application.findById(id);
            if (!app) return res.status(404).json({ error: 'Application not found' });
            return res.json(app);
        } catch (e) {
            return res.status(500).json({ error: 'Failed to fetch application' });
        }
    }
    try {
        const db = getDatabase();
        const stmt = db.prepare('SELECT * FROM applications WHERE id = ?');
        stmt.bind([id]);
        if (stmt.step()) {
            const row = stmt.getAsObject();
            stmt.free();
            return res.json(row);
        }
        stmt.free();
        return res.status(404).json({ error: 'Application not found' });
    } catch (e) {
        return res.status(500).json({ error: 'Failed to fetch application (SQLite)' });
    }
});

/* ------------------------------------------------------------------ */
/*  PATCH /api/applications/:id  –  Update status / review notes       */
/* ------------------------------------------------------------------ */
router.patch('/:id', async (req, res) => {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    const validStatuses = ['submitted', 'under_review', 'shortlisted', 'approved', 'rejected'];
    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    if (isMongoConnected()) {
        try {
            const update: any = {};
            if (status) update.status = status;
            if (reviewNotes !== undefined) update.reviewNotes = reviewNotes;
            const updated = await Application.findByIdAndUpdate(id, update, { new: true });
            if (!updated) return res.status(404).json({ error: 'Application not found' });
            return res.json(updated);
        } catch (e) {
            return res.status(500).json({ error: 'Failed to update application' });
        }
    }

    try {
        const db = getDatabase();
        const stmt = db.prepare(
            'UPDATE applications SET status = ?, review_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
        );
        stmt.run([status || null, reviewNotes || null, id]);
        stmt.free();
        saveDatabase();
        return res.json({ message: 'Application updated' });
    } catch (e) {
        return res.status(500).json({ error: 'Failed to update application (SQLite)' });
    }
});

/* ------------------------------------------------------------------ */
/*  DELETE /api/applications/:id  –  Remove an application             */
/* ------------------------------------------------------------------ */
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    if (isMongoConnected()) {
        try {
            await Application.findByIdAndDelete(id);
            return res.json({ message: 'Application deleted' });
        } catch (e) {
            return res.status(500).json({ error: 'Failed to delete application' });
        }
    }
    try {
        const db = getDatabase();
        const stmt = db.prepare('DELETE FROM applications WHERE id = ?');
        stmt.run([id]);
        stmt.free();
        saveDatabase();
        return res.json({ message: 'Application deleted' });
    } catch (e) {
        return res.status(500).json({ error: 'Failed to delete application (SQLite)' });
    }
});

/* ------------------------------------------------------------------ */
/*  GET /api/applications/stats/summary  –  Application Statistics    */
/* ------------------------------------------------------------------ */
router.get('/stats/summary', async (_req, res) => {
    if (isMongoConnected()) {
        try {
            const apps = await Application.find();
            
            // Count by category
            const categoryStats = {
                'Air Pollution': apps.filter(a => a.section1?.category === 'Air Pollution').length,
                'Water Pollution': apps.filter(a => a.section1?.category === 'Water Pollution').length,
                'Land Pollution': apps.filter(a => a.section1?.category === 'Land Pollution').length,
            };

            // Count by status
            const statusStats = {
                submitted: apps.filter(a => a.status === 'submitted').length,
                under_review: apps.filter(a => a.status === 'under_review').length,
                shortlisted: apps.filter(a => a.status === 'shortlisted').length,
                approved: apps.filter(a => a.status === 'approved').length,
                rejected: apps.filter(a => a.status === 'rejected').length,
            };

            return res.json({
                total: apps.length,
                categoryStats,
                statusStats,
                lastUpdated: new Date().toISOString(),
            });
        } catch (e) {
            return res.status(500).json({ error: 'Failed to fetch statistics (MongoDB)' });
        }
    }

    try {
        const db = getDatabase();
        
        // Get all applications for counting
        const stmt = db.prepare('SELECT category, status FROM applications');
        const apps: any[] = [];
        while (stmt.step()) {
            apps.push(stmt.getAsObject());
        }
        stmt.free();

        // Count by category
        const categoryStats = {
            'Air Pollution': apps.filter(a => a.category === 'Air Pollution').length,
            'Water Pollution': apps.filter(a => a.category === 'Water Pollution').length,
            'Land Pollution': apps.filter(a => a.category === 'Land Pollution').length,
        };

        // Count by status
        const statusStats = {
            submitted: apps.filter(a => a.status === 'submitted').length,
            under_review: apps.filter(a => a.status === 'under_review').length,
            shortlisted: apps.filter(a => a.status === 'shortlisted').length,
            approved: apps.filter(a => a.status === 'approved').length,
            rejected: apps.filter(a => a.status === 'rejected').length,
        };

        return res.json({
            total: apps.length,
            categoryStats,
            statusStats,
            lastUpdated: new Date().toISOString(),
        });
    } catch (e) {
        return res.status(500).json({ error: 'Failed to fetch statistics (SQLite)' });
    }
});

export default router;

