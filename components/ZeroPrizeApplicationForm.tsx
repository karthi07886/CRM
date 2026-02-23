import React, { useState, useRef } from 'react';

/* ════════════════════════════════════════════════════════════════════════════ */
/*  TYPES & INTERFACES                                                          */
/* ════════════════════════════════════════════════════════════════════════════ */
export interface ApplicationFormData {
  // Section 1: Applicant Profile & Eligibility
  solutionTitle: string;
  category: 'Air Pollution' | 'Water Pollution' | 'Land Pollution' | '';
  implementationReadiness: string;
  teamComposition: string;
  websiteUrl: string;

  // Section 2: Technical Description & Innovation
  mechanismOfAction: string;
  noveltyDescription: string;
  
  // Conditional fields based on category
  targetPollutants?: string;  // For Air/Water
  wasteType?: string;  // For Land
  traceabilityType?: 'GPS' | 'QR' | 'Barcode' | '';  // For Land
  deploymentStatus: string;

  // Section 3: Impact Verification Strategy
  baselinePlan: string;
  baselineDataSource?: string;
  baselineMonitoringDuration?: string;
  controlStrategy: string;
  accreditationCompliance?: boolean;
  riskMitigationPlan?: string;
  deploymentMappingFile?: File | null;

  // Section 4: Feasibility & Economic Viability
  totalCostOfOwnership: string;
  tcoExplanation?: string;
  unitCostOfImpact: string;
  unitCostExplanation?: string;
  regulatoryCompliance: string;
  scalability: string;
  policyAlignment: string;
  dashboardDataSharingConsent?: boolean;
  businessPlanFile?: File | null;
  financialUploadFile?: File | null;

  // Section 5: Community & Secondary Impacts
  communityEngagement?: string;
  adoptionSupport?: string;
  socialBenefits?: string;
  institutionalBehaviouralChange?: string;
  equityInclusion?: string;
  replicableCommunityModel?: string;
  supportingDocumentsFile?: File | null;

  // Section 6: Prior Awards, Funding & Recognition
  priorRecognition?: boolean;
  recognitionDetails?: string;
}

interface ValidationErrors {
  [key: string]: string;
}

/* ════════════════════════════════════════════════════════════════════════════ */
/*  VALIDATION UTILITIES                                                        */
/* ════════════════════════════════════════════════════════════════════════════ */
const validateForm = (data: Partial<ApplicationFormData>, currentSection: number): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (currentSection === 1) {
    if (!data.solutionTitle?.trim()) errors.solutionTitle = 'Solution title is required';
    if (!data.category) errors.category = 'Category selection is required';
    if (!data.implementationReadiness?.trim()) errors.implementationReadiness = 'Implementation readiness is required';
    if (!data.teamComposition?.trim()) errors.teamComposition = 'Team composition is required';
    if (data.websiteUrl && !isValidURL(data.websiteUrl)) errors.websiteUrl = 'Please enter a valid URL';
  }

  if (currentSection === 2) {
    if (!data.mechanismOfAction?.trim()) errors.mechanismOfAction = 'Mechanism of action is required';
    if (!data.noveltyDescription?.trim()) errors.noveltyDescription = 'Novelty description is required';
    if (data.category === 'Air Pollution' || data.category === 'Water Pollution') {
      if (!data.targetPollutants?.trim()) errors.targetPollutants = 'Target pollutants are required for this category';
    }
    if (data.category === 'Land Pollution') {
      if (!data.wasteType?.trim()) errors.wasteType = 'Waste type is required for Land Pollution';
      if (!data.traceabilityType) errors.traceabilityType = 'Digital traceability approach is required';
    }
    if (!data.deploymentStatus?.trim()) errors.deploymentStatus = 'Deployment status is required';
  }

  if (currentSection === 3) {
    if (!data.baselinePlan?.trim()) errors.baselinePlan = 'Baseline plan is required';
    if (!data.controlStrategy?.trim()) errors.controlStrategy = 'Control strategy is required';
  }

  if (currentSection === 4) {
    if (!data.totalCostOfOwnership?.trim()) errors.totalCostOfOwnership = 'Total cost of ownership is required';
    if (!data.unitCostOfImpact?.trim()) errors.unitCostOfImpact = 'Unit cost of impact is required';
    if (!data.regulatoryCompliance?.trim()) errors.regulatoryCompliance = 'Regulatory compliance information is required';
    if (!data.scalability?.trim()) errors.scalability = 'Scalability plan is required';
  }

  return errors;
};

const isValidURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/* ════════════════════════════════════════════════════════════════════════════ */
/*  FORM SECTION COMPONENTS                                                     */
/* ════════════════════════════════════════════════════════════════════════════ */

interface SectionProps {
  data: Partial<ApplicationFormData>;
  onChange: (key: keyof ApplicationFormData, value: any) => void;
  errors: ValidationErrors;
}

function Section1({ data, onChange, errors }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-indigo-900 mb-2">Section 1: Applicant Profile & Eligibility</h3>
        <p className="text-sm text-indigo-800">Provide basic information about your solution and organization</p>
      </div>

      {/* Solution Title */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Solution Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.solutionTitle || ''}
          onChange={e => onChange('solutionTitle', e.target.value)}
          placeholder="e.g., Advanced Air Quality Monitoring System"
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.solutionTitle ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.solutionTitle && <p className="text-red-600 text-sm mt-1">{errors.solutionTitle}</p>}
      </div>

      {/* Category Selection */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Category <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-4">
          {['Air Pollution', 'Water Pollution', 'Land Pollution'].map(cat => (
            <button
              key={cat}
              onClick={() => onChange('category', cat)}
              className={`p-3 border-2 rounded-lg font-semibold transition-all ${
                data.category === cat
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              {cat === 'Air Pollution' ? '💨' : cat === 'Water Pollution' ? '💧' : '🌱'} {cat}
            </button>
          ))}
        </div>
        {errors.category && <p className="text-red-600 text-sm mt-1">{errors.category}</p>}
      </div>

      {/* Implementation Readiness */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Implementation Readiness <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.implementationReadiness || ''}
          onChange={e => onChange('implementationReadiness', e.target.value)}
          placeholder="Describe your team's readiness and relevant experience..."
          rows={3}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.implementationReadiness ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.implementationReadiness && <p className="text-red-600 text-sm mt-1">{errors.implementationReadiness}</p>}
      </div>

      {/* Team Composition */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Team Composition <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.teamComposition || ''}
          onChange={e => onChange('teamComposition', e.target.value)}
          placeholder="e.g., 3 engineers, 1 product manager, 2 operations staff"
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.teamComposition ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.teamComposition && <p className="text-red-600 text-sm mt-1">{errors.teamComposition}</p>}
      </div>

      {/* Website URL */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Organisation Website URL
        </label>
        <input
          type="url"
          value={data.websiteUrl || ''}
          onChange={e => onChange('websiteUrl', e.target.value)}
          placeholder="https://example.com"
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.websiteUrl ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.websiteUrl && <p className="text-red-600 text-sm mt-1">{errors.websiteUrl}</p>}
      </div>
    </div>
  );
}

function Section2({ data, onChange, errors }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-blue-900 mb-2">Section 2: Technical Description & Innovation</h3>
        <p className="text-sm text-blue-800">Explain your technology and its unique innovations</p>
      </div>

      {/* Mechanism of Action */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Mechanism of Action <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.mechanismOfAction || ''}
          onChange={e => onChange('mechanismOfAction', e.target.value)}
          placeholder="Describe how your solution works..."
          rows={4}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.mechanismOfAction ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.mechanismOfAction && <p className="text-red-600 text-sm mt-1">{errors.mechanismOfAction}</p>}
      </div>

      {/* Novelty Description */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Novelty & Innovation <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.noveltyDescription || ''}
          onChange={e => onChange('noveltyDescription', e.target.value)}
          placeholder="What makes your solution innovative and different from existing solutions?"
          rows={4}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.noveltyDescription ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.noveltyDescription && <p className="text-red-600 text-sm mt-1">{errors.noveltyDescription}</p>}
      </div>

      {/* Category-Specific Fields */}
      {data.category === 'Air Pollution' || data.category === 'Water Pollution' ? (
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
            Target Pollutants <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.targetPollutants || ''}
            onChange={e => onChange('targetPollutants', e.target.value)}
            placeholder="e.g., PM2.5, NO2, CO" 
            className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
              errors.targetPollutants ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
            }`}
          />
          {errors.targetPollutants && <p className="text-red-600 text-sm mt-1">{errors.targetPollutants}</p>}
        </div>
      ) : data.category === 'Land Pollution' ? (
        <>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
              Waste Type <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.wasteType || ''}
              onChange={e => onChange('wasteType', e.target.value)}
              placeholder="e.g., Plastic waste, Electronic waste, Hazardous waste"
              className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
                errors.wasteType ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
              }`}
            />
            {errors.wasteType && <p className="text-red-600 text-sm mt-1">{errors.wasteType}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
              Digital Traceability Approach <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-4">
              {['GPS', 'QR', 'Barcode'].map(type => (
                <button
                  key={type}
                  onClick={() => onChange('traceabilityType', type as any)}
                  className={`p-3 border-2 rounded-lg font-semibold transition-all ${
                    data.traceabilityType === type
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            {errors.traceabilityType && <p className="text-red-600 text-sm mt-1">{errors.traceabilityType}</p>}
          </div>
        </>
      ) : null}

      {/* Deployment Status */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Current Deployment Status <span className="text-red-500">*</span>
        </label>
        <select
          value={data.deploymentStatus || ''}
          onChange={e => onChange('deploymentStatus', e.target.value)}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.deploymentStatus ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        >
          <option value="">Select deployment status...</option>
          <option value="Pilot phase">Pilot phase</option>
          <option value="Scale-up phase">Scale-up phase</option>
          <option value="Operational phase">Operational phase</option>
          <option value="Commercialization phase">Commercialization phase</option>
        </select>
        {errors.deploymentStatus && <p className="text-red-600 text-sm mt-1">{errors.deploymentStatus}</p>}
      </div>
    </div>
  );
}

function Section3({ data, onChange, errors, onFileChange }: SectionProps & { files: any; onFileChange: (key: string, file: File | null) => void }) {
  const deploymentFileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-green-900 mb-2">Section 3: Impact Verification Strategy</h3>
        <p className="text-sm text-green-800">Define how you'll measure and verify impact</p>
      </div>

      {/* Baseline Plan */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Baseline Plan <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.baselinePlan || ''}
          onChange={e => onChange('baselinePlan', e.target.value)}
          placeholder="Describe your baseline conditions and monitoring plan..."
          rows={4}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.baselinePlan ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.baselinePlan && <p className="text-red-600 text-sm mt-1">{errors.baselinePlan}</p>}
      </div>

      {/* Baseline Data Source */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Baseline Data Source
        </label>
        <input
          type="text"
          value={data.baselineDataSource || ''}
          onChange={e => onChange('baselineDataSource', e.target.value)}
          placeholder="e.g., Government records, sensor readings, lab tests"
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Baseline Monitoring Duration */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Baseline Monitoring Duration
        </label>
        <input
          type="text"
          value={data.baselineMonitoringDuration || ''}
          onChange={e => onChange('baselineMonitoringDuration', e.target.value)}
          placeholder="e.g., 6 months, 1 year"
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Control Strategy */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Control Strategy <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.controlStrategy || ''}
          onChange={e => onChange('controlStrategy', e.target.value)}
          placeholder="Describe your control methodology and verification approach..."
          rows={4}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.controlStrategy ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.controlStrategy && <p className="text-red-600 text-sm mt-1">{errors.controlStrategy}</p>}
      </div>

      {/* Compliance Checkbox */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={data.accreditationCompliance || false}
          onChange={e => onChange('accreditationCompliance', e.target.checked)}
          className="w-4 h-4 rounded border-gray-300"
        />
        <label className="ml-3 text-sm font-semibold text-gray-700">
          Our solution meets accreditation and compliance standards
        </label>
      </div>

      {/* Risk Mitigation Plan */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Risk Mitigation Plan
        </label>
        <textarea
          value={data.riskMitigationPlan || ''}
          onChange={e => onChange('riskMitigationPlan', e.target.value)}
          placeholder="Describe potential risks and mitigation strategies..."
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Deployment Mapping File Upload */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Deployment Mapping Image
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => deploymentFileInputRef.current?.click()}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 border-2 border-indigo-300 rounded-lg font-semibold hover:bg-indigo-200 transition-colors"
          >
            📎 Choose File
          </button>
          <span className={`text-sm ${(data.deploymentMappingFile as any)?.name ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>
            {(data.deploymentMappingFile as any)?.name || 'No file selected'}
          </span>
        </div>
        <input
          ref={deploymentFileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
          onChange={e => onFileChange('deploymentMappingFile', e.target.files?.[0] || null)}
          className="hidden"
        />
        <p className="text-xs text-gray-500 mt-1">Accepted: PDF, DOC, DOCX, PNG, JPG, ZIP (Max 10MB)</p>
      </div>
    </div>
  );
}

function Section4({ data, onChange, errors, onFileChange }: SectionProps & { files: any; onFileChange: (key: string, file: File | null) => void }) {
  const businessPlanRef = useRef<HTMLInputElement>(null);
  const financialRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-purple-900 mb-2">Section 4: Feasibility & Economic Viability</h3>
        <p className="text-sm text-purple-800">Provide economic and scalability details</p>
      </div>

      {/* Total Cost of Ownership */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Total Cost of Ownership <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.totalCostOfOwnership || ''}
          onChange={e => onChange('totalCostOfOwnership', e.target.value)}
          placeholder="e.g., $500,000"
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.totalCostOfOwnership ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.totalCostOfOwnership && <p className="text-red-600 text-sm mt-1">{errors.totalCostOfOwnership}</p>}
      </div>

      {/* TCO Explanation */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          TCO Explanation
        </label>
        <textarea
          value={data.tcoExplanation || ''}
          onChange={e => onChange('tcoExplanation', e.target.value)}
          placeholder="Explain the cost breakdown..."
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Unit Cost of Impact */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Unit Cost of Impact <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.unitCostOfImpact || ''}
          onChange={e => onChange('unitCostOfImpact', e.target.value)}
          placeholder="e.g., $10 per ton of waste treated"
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors ${
            errors.unitCostOfImpact ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.unitCostOfImpact && <p className="text-red-600 text-sm mt-1">{errors.unitCostOfImpact}</p>}
      </div>

      {/* Unit Cost Explanation */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Unit Cost Explanation
        </label>
        <textarea
          value={data.unitCostExplanation || ''}
          onChange={e => onChange('unitCostExplanation', e.target.value)}
          placeholder="How did you calculate the unit cost?"
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Regulatory Compliance */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Regulatory Compliance <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.regulatoryCompliance || ''}
          onChange={e => onChange('regulatoryCompliance', e.target.value)}
          placeholder="Describe compliance with local, state, and international regulations..."
          rows={3}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.regulatoryCompliance ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.regulatoryCompliance && <p className="text-red-600 text-sm mt-1">{errors.regulatoryCompliance}</p>}
      </div>

      {/* Scalability Plan */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Scalability Plan <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.scalability || ''}
          onChange={e => onChange('scalability', e.target.value)}
          placeholder="How will your solution scale to reach more communities?"
          rows={4}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.scalability ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.scalability && <p className="text-red-600 text-sm mt-1">{errors.scalability}</p>}
      </div>

      {/* Policy Alignment */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Policy Alignment <span className="text-red-500">*</span>
        </label>
        <textarea
          value={data.policyAlignment || ''}
          onChange={e => onChange('policyAlignment', e.target.value)}
          placeholder="How does your solution align with national and international policies?"
          rows={3}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition-colors resize-none ${
            errors.policyAlignment ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-indigo-500'
          }`}
        />
        {errors.policyAlignment && <p className="text-red-600 text-sm mt-1">{errors.policyAlignment}</p>}
      </div>

      {/* Dashboard Data Sharing Consent */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={data.dashboardDataSharingConsent || false}
          onChange={e => onChange('dashboardDataSharingConsent', e.target.checked)}
          className="w-4 h-4 rounded border-gray-300"
        />
        <label className="ml-3 text-sm font-semibold text-gray-700">
          I consent to share anonymized data on the impact dashboard
        </label>
      </div>

      {/* Business Plan Upload */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Business Plan
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => businessPlanRef.current?.click()}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 border-2 border-indigo-300 rounded-lg font-semibold hover:bg-indigo-200 transition-colors"
          >
            📎 Choose File
          </button>
          <span className={`text-sm ${(data.businessPlanFile as any)?.name ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>
            {(data.businessPlanFile as any)?.name || 'No file selected'}
          </span>
        </div>
        <input
          ref={businessPlanRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.zip"
          onChange={e => onFileChange('businessPlanFile', e.target.files?.[0] || null)}
          className="hidden"
        />
        <p className="text-xs text-gray-500 mt-1">Accepted: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP (Max 10MB)</p>
      </div>

      {/* Financial Document Upload */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Financial Documentation
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => financialRef.current?.click()}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 border-2 border-indigo-300 rounded-lg font-semibold hover:bg-indigo-200 transition-colors"
          >
            📎 Choose File
          </button>
          <span className={`text-sm ${(data.financialUploadFile as any)?.name ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>
            {(data.financialUploadFile as any)?.name || 'No file selected'}
          </span>
        </div>
        <input
          ref={financialRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.zip"
          onChange={e => onFileChange('financialUploadFile', e.target.files?.[0] || null)}
          className="hidden"
        />
        <p className="text-xs text-gray-500 mt-1">Accepted: PDF, DOC, DOCX, XLS, XLSX, ZIP (Max 10MB)</p>
      </div>
    </div>
  );
}

function Section5({ data, onChange, onFileChange }: SectionProps & { files: any; onFileChange: (key: string, file: File | null) => void }) {
  const supportingDocsRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-orange-900 mb-2">Section 5: Community & Secondary Impacts</h3>
        <p className="text-sm text-orange-800">Describe community engagement and social benefits</p>
      </div>

      {/* Community Engagement */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Community Engagement Strategy
        </label>
        <textarea
          value={data.communityEngagement || ''}
          onChange={e => onChange('communityEngagement', e.target.value)}
          placeholder="How will you engage with local communities?"
          rows={4}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Adoption Support */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Adoption Support for Communities
        </label>
        <textarea
          value={data.adoptionSupport || ''}
          onChange={e => onChange('adoptionSupport', e.target.value)}
          placeholder="What support will you provide for adoption?"
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Social Benefits */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Social & Livelihood Benefits
        </label>
        <textarea
          value={data.socialBenefits || ''}
          onChange={e => onChange('socialBenefits', e.target.value)}
          placeholder="What social and livelihood benefits will communities experience?"
          rows={4}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Institutional Behavioral Change */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Institutional Behavioral Change
        </label>
        <textarea
          value={data.institutionalBehaviouralChange || ''}
          onChange={e => onChange('institutionalBehaviouralChange', e.target.value)}
          placeholder="How will your solution drive institutional behavior change?"
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Equity & Inclusion */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Equity & Inclusion
        </label>
        <textarea
          value={data.equityInclusion || ''}
          onChange={e => onChange('equityInclusion', e.target.value)}
          placeholder="How does your solution ensure equity and inclusion?"
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Replicable Community Model */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Replicable Community Model
        </label>
        <textarea
          value={data.replicableCommunityModel || ''}
          onChange={e => onChange('replicableCommunityModel', e.target.value)}
          placeholder="What makes your model replicable in other communities?"
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
        />
      </div>

      {/* Supporting Documents Upload */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
          Supporting Documents
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => supportingDocsRef.current?.click()}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 border-2 border-indigo-300 rounded-lg font-semibold hover:bg-indigo-200 transition-colors"
          >
            📎 Choose File
          </button>
          <span className={`text-sm ${(data.supportingDocumentsFile as any)?.name ? 'text-green-600 font-semibold' : 'text-gray-600'}`}>
            {(data.supportingDocumentsFile as any)?.name || 'No file selected'}
          </span>
        </div>
        <input
          ref={supportingDocsRef}
          type="file"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
          onChange={e => onFileChange('supportingDocumentsFile', e.target.files?.[0] || null)}
          className="hidden"
        />
        <p className="text-xs text-gray-500 mt-1">Accepted: PDF, DOC, DOCX, PNG, JPG, ZIP (Max 10MB)</p>
      </div>
    </div>
  );
}

function Section6({ data, onChange }: SectionProps) {
  return (
    <div className="space-y-6">
      <div className="bg-pink-50 border border-pink-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-bold text-pink-900 mb-2">Section 6: Prior Awards, Funding & Recognition</h3>
        <p className="text-sm text-pink-800">Share your organization's achievements and funding history</p>
      </div>

      {/* Prior Recognition Checkbox */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={data.priorRecognition || false}
          onChange={e => onChange('priorRecognition', e.target.checked)}
          className="w-4 h-4 rounded border-gray-300"
        />
        <label className="ml-3 text-sm font-semibold text-gray-700">
          Our organization has received prior awards or recognition
        </label>
      </div>

      {/* Recognition Details */}
      {data.priorRecognition && (
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1 uppercase tracking-wider">
            Recognition Details
          </label>
          <textarea
            value={data.recognitionDetails || ''}
            onChange={e => onChange('recognitionDetails', e.target.value)}
            placeholder="List awards, recognitions, funding received, and other achievements..."
            rows={5}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
          />
        </div>
      )}

      {!data.priorRecognition && (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <p className="text-gray-600 text-sm">No prior awards selected. Your application is still welcome!</p>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════ */
/*  MAIN FORM COMPONENT                                                         */
/* ════════════════════════════════════════════════════════════════════════════ */

export const ZeroPrizeApplicationForm: React.FC = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [formData, setFormData] = useState<Partial<ApplicationFormData>>({
    category: '',
    traceabilityType: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleFieldChange = (key: keyof ApplicationFormData, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    // Clear error for this field on change
    if (errors[key]) {
      setErrors(prev => {
        const { [key]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleFileChange = (key: string, file: File | null) => {
    setFormData(prev => ({ ...prev, [key]: file }));
  };

  const handleNext = () => {
    const sectionErrors = validateForm(formData, currentSection);
    if (Object.keys(sectionErrors).length > 0) {
      setErrors(sectionErrors);
      return;
    }
    setErrors({});
    if (currentSection < 6) setCurrentSection(currentSection + 1);
  };

  const handlePrevious = () => {
    setErrors({});
    if (currentSection > 1) setCurrentSection(currentSection - 1);
  };

  const handleSubmit = async () => {
    // Validate all sections
    let hasErrors = false;
    for (let section = 1; section <= 6; section++) {
      const sectionErrors = validateForm(formData, section);
      if (Object.keys(sectionErrors).length > 0) {
        hasErrors = true;
        setErrors(sectionErrors);
        setCurrentSection(section);
        return;
      }
    }

    // Prepare FormData for multipart upload
    const formDataForSubmit = new FormData();

    // Add all form fields
    formDataForSubmit.append('solutionTitle', formData.solutionTitle || '');
    formDataForSubmit.append('category', formData.category || '');
    formDataForSubmit.append('implementationReadiness', formData.implementationReadiness || '');
    formDataForSubmit.append('teamComposition', formData.teamComposition || '');
    formDataForSubmit.append('websiteUrl', formData.websiteUrl || '');
    formDataForSubmit.append('mechanismOfAction', formData.mechanismOfAction || '');
    formDataForSubmit.append('noveltyDescription', formData.noveltyDescription || '');
    formDataForSubmit.append('targetPollutants', formData.targetPollutants || '');
    formDataForSubmit.append('wasteType', formData.wasteType || '');
    formDataForSubmit.append('traceabilityType', formData.traceabilityType || '');
    formDataForSubmit.append('deploymentStatus', formData.deploymentStatus || '');
    formDataForSubmit.append('baselinePlan', formData.baselinePlan || '');
    formDataForSubmit.append('baselineDataSource', formData.baselineDataSource || '');
    formDataForSubmit.append('baselineMonitoringDuration', formData.baselineMonitoringDuration || '');
    formDataForSubmit.append('controlStrategy', formData.controlStrategy || '');
    formDataForSubmit.append('accreditationCompliance', String(formData.accreditationCompliance || false));
    formDataForSubmit.append('riskMitigationPlan', formData.riskMitigationPlan || '');
    formDataForSubmit.append('totalCostOfOwnership', formData.totalCostOfOwnership || '');
    formDataForSubmit.append('tcoExplanation', formData.tcoExplanation || '');
    formDataForSubmit.append('unitCostOfImpact', formData.unitCostOfImpact || '');
    formDataForSubmit.append('unitCostExplanation', formData.unitCostExplanation || '');
    formDataForSubmit.append('regulatoryCompliance', formData.regulatoryCompliance || '');
    formDataForSubmit.append('scalability', formData.scalability || '');
    formDataForSubmit.append('policyAlignment', formData.policyAlignment || '');
    formDataForSubmit.append('dashboardDataSharingConsent', String(formData.dashboardDataSharingConsent || false));
    formDataForSubmit.append('communityEngagement', formData.communityEngagement || '');
    formDataForSubmit.append('adoptionSupport', formData.adoptionSupport || '');
    formDataForSubmit.append('socialBenefits', formData.socialBenefits || '');
    formDataForSubmit.append('institutionalBehaviouralChange', formData.institutionalBehaviouralChange || '');
    formDataForSubmit.append('equityInclusion', formData.equityInclusion || '');
    formDataForSubmit.append('replicableCommunityModel', formData.replicableCommunityModel || '');
    formDataForSubmit.append('priorRecognition', String(formData.priorRecognition || false));
    formDataForSubmit.append('recognitionDetails', formData.recognitionDetails || '');

    // Add files if they exist
    if (formData.deploymentMappingFile) {
      formDataForSubmit.append('deploymentMappingFile', formData.deploymentMappingFile);
    }
    if (formData.businessPlanFile) {
      formDataForSubmit.append('businessPlanFile', formData.businessPlanFile);
    }
    if (formData.financialUploadFile) {
      formDataForSubmit.append('financialsFile', formData.financialUploadFile);
    }
    if (formData.supportingDocumentsFile) {
      formDataForSubmit.append('supportingDocumentsFile', formData.supportingDocumentsFile);
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        body: formDataForSubmit,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit application');
      }

      setSubmitSuccess(true);
      setFormData({});
      setCurrentSection(1);

      // Reset success message after 3 seconds
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (error: any) {
      setSubmitError(error.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const sectionTitles = [
    'Applicant Profile & Eligibility',
    'Technical Description & Innovation',
    'Impact Verification Strategy',
    'Feasibility & Economic Viability',
    'Community & Secondary Impacts',
    'Prior Awards & Recognition',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Zero Prize Application</h1>
          <p className="text-lg text-gray-600">Submit your innovative pollution prevention solution</p>
        </div>

        {/* Success Message */}
        {submitSuccess && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
            <p className="font-bold">Application submitted successfully!</p>
            <p className="text-sm">Your application has been received and will be reviewed by our team.</p>
          </div>
        )}

        {/* Error Message */}
        {submitError && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
            <p className="font-bold">Submission Error</p>
            <p className="text-sm">{submitError}</p>
          </div>
        )}

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <React.Fragment key={step}>
                <button
                  onClick={() => {
                    setErrors({});
                    setCurrentSection(step);
                  }}
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition-all ${
                    step === currentSection
                      ? 'bg-indigo-600 text-white shadow-lg scale-110'
                      : step < currentSection
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-300 text-gray-600 hover:bg-gray-400'
                  }`}
                >
                  {step < currentSection ? '✓' : step}
                </button>
                {step < 6 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded transition-colors ${
                      step < currentSection ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="text-center text-sm text-gray-600 font-semibold">
            Section {currentSection} of 6: {sectionTitles[currentSection - 1]}
          </p>
        </div>

        {/* Form Sections */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          {currentSection === 1 && <Section1 data={formData} onChange={handleFieldChange} errors={errors} />}
          {currentSection === 2 && <Section2 data={formData} onChange={handleFieldChange} errors={errors} />}
          {currentSection === 3 && (
            <Section3 data={formData} onChange={handleFieldChange} errors={errors} files={{}} onFileChange={handleFileChange} />
          )}
          {currentSection === 4 && (
            <Section4 data={formData} onChange={handleFieldChange} errors={errors} files={{}} onFileChange={handleFileChange} />
          )}
          {currentSection === 5 && (
            <Section5 data={formData} onChange={handleFieldChange} errors={errors} files={{}} onFileChange={handleFileChange} />
          )}
          {currentSection === 6 && <Section6 data={formData} onChange={handleFieldChange} errors={errors} />}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentSection === 1}
            className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          {currentSection === 6 ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
            >
              Next
            </button>
          )}
        </div>

        {/* Help Text */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-semibold mb-1">Need help?</p>
          <p>Please ensure all required fields (marked with *) are completed. You can navigate between sections to review your answers.</p>
        </div>
      </div>
    </div>
  );
};

export default ZeroPrizeApplicationForm;
