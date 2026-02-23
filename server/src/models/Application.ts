import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
    {
        // ─────────────────────────────────────────────────────────────────
        // SECTION 1 – Applicant Profile & Eligibility
        // ─────────────────────────────────────────────────────────────────
        section1: {
            solutionTitle: { type: String, required: true, trim: true },
            category: {
                type: String,
                required: true,
                enum: ['Air Pollution', 'Water Pollution', 'Land Pollution'],
            },
            websiteUrl: { type: String, trim: true },
            teamComposition: { type: String, required: true },
            implementationReadiness: { type: String, required: true },
        },

        // ─────────────────────────────────────────────────────────────────
        // SECTION 2 – Technical Description & Innovation
        // ─────────────────────────────────────────────────────────────────
        section2: {
            mechanismOfAction: { type: String, required: true },
            noveltyDescription: { type: String, required: true },
            // Category-specific: Air/Water → targetPollutants | Land → wasteType
            targetPollutants: { type: String },
            wasteType: { type: String },
            deploymentStatus: { type: String, required: true },
        },

        // ─────────────────────────────────────────────────────────────────
        // SECTION 3 – Impact Verification Strategy
        // ─────────────────────────────────────────────────────────────────
        section3: {
            baselinePlan: { type: String, required: true },
            controlStrategy: { type: String, required: true },
            // File upload paths
            deploymentMappingFile: { type: String },  // stored file path/URL
        },

        // ─────────────────────────────────────────────────────────────────
        // SECTION 4 – Feasibility & Economic Viability
        // ─────────────────────────────────────────────────────────────────
        section4: {
            totalCostOfOwnership: { type: String, required: true },
            unitCostOfImpact: { type: String, required: true },
            regulatoryCompliance: { type: String, required: true },
            scalability: { type: String, required: true },
            policyAlignment: { type: String, required: true },
            // File upload paths
            financialsFile: { type: String },
            businessPlanFile: { type: String },
        },

        // ─────────────────────────────────────────────────────────────────
        // SECTION 5 – Community & Secondary Impacts
        // ─────────────────────────────────────────────────────────────────
        section5: {
            communityEngagement: { type: String },
            socialLivelihoodBenefits: { type: String },
        },

        // ─────────────────────────────────────────────────────────────────
        // SECTION 6 – Prior Awards, Funding & Recognition
        // ─────────────────────────────────────────────────────────────────
        section6: {
            priorAwards: { type: String },
            fundingReceived: { type: String },
            recognitions: { type: String },
            // File upload path
            supportingDocumentsFile: { type: String },
        },

        // ─────────────────────────────────────────────────────────────────
        // INTERNAL TRACKING
        // ─────────────────────────────────────────────────────────────────
        status: {
            type: String,
            enum: ['submitted', 'under_review', 'shortlisted', 'approved', 'rejected'],
            default: 'submitted',
        },
        reviewNotes: { type: String },
    },
    { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
