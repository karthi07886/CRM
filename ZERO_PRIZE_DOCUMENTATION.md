# Zero Prize Application Management System - Documentation

## Overview
This implementation provides a complete Zero Prize Application Management System with form validation, conditional field handling, file uploads, and comprehensive data display.

## System Architecture

### Frontend Components

#### 1. **ZeroPrizeApplicationForm** (`components/ZeroPrizeApplicationForm.tsx`)
A 6-section multi-step form component that collects comprehensive environmental solution data.

**Features:**
- Multi-step form wizard interface with progress tracking
- Real-time validation with error messages
- Dynamic conditional fields based on category selection
- File upload support for 4 different documents
- Success/error feedback messages
- Mobile-responsive design

**Form Sections:**

##### Section 1: Applicant Profile & Eligibility
```
Fields:
- solutionTitle (required) - String
- category (required) - Enum: Air Pollution / Water Pollution / Land Pollution
- implementationReadiness (required) - Text
- teamComposition (required) - String
- websiteUrl (optional) - URL
```

##### Section 2: Technical Description & Innovation
```
Fields:
- mechanismOfAction (required) - Text
- noveltyDescription (required) - Text
- deploymentStatus (required) - Enum: Pilot | Scale-up | Operational | Commercialization

Conditional Fields:
- If Air/Water Pollution: targetPollutants (required)
- If Land Pollution: wasteType (required), traceabilityType (required)
```

##### Section 3: Impact Verification Strategy
```
Fields:
- baselinePlan (required) - Text
- baselineDataSource (optional) - String
- baselineMonitoringDuration (optional) - String
- controlStrategy (required) - Text
- accreditationCompliance (optional) - Boolean
- riskMitigationPlan (optional) - Text
- deploymentMappingFile (optional) - File upload
```

##### Section 4: Feasibility & Economic Viability
```
Fields:
- totalCostOfOwnership (required) - String
- tcoExplanation (optional) - Text
- unitCostOfImpact (required) - String
- unitCostExplanation (optional) - Text
- regulatoryCompliance (required) - Text
- scalability (required) - Text
- policyAlignment (required) - Text
- dashboardDataSharingConsent (optional) - Boolean
- businessPlanFile (optional) - File upload
- financialUploadFile (optional) - File upload
```

##### Section 5: Community & Secondary Impacts
```
Fields:
- communityEngagement (optional) - Text
- adoptionSupport (optional) - Text
- socialBenefits (optional) - Text
- institutionalBehaviouralChange (optional) - Text
- equityInclusion (optional) - Text
- replicableCommunityModel (optional) - Text
- supportingDocumentsFile (optional) - File upload
```

##### Section 6: Prior Awards, Funding & Recognition
```
Fields:
- priorRecognition (optional) - Boolean
- recognitionDetails (conditional) - Text (shown only if priorRecognition is true)
```

#### 2. **ApplicationsTable** (`components/ApplicationsTable.tsx`)
Displays submitted applications with filtering, searching, and detailed review capabilities.

**Features:**
- Dual view modes: Cards and Table
- Real-time search across solutions, mechanism, and team
- Filter by category (Air/Water/Land)
- Filter by status (Submitted/Under Review/Shortlisted/Approved/Rejected)
- Dynamic counters showing applications per category and status
- Detailed application drawer with all 6 sections
- Status update functionality with review notes
- File download links for uploaded documents

### Backend Components

#### 1. **Application Model** (`server/src/models/Application.ts`)
MongoDB/Mongoose schema storing comprehensive application data with 6 sections and status tracking.

#### 2. **API Routes** (`server/src/routes/applications.ts`)

**POST /api/applications**
- Accepts multipart form data with files
- Validates all required fields before submission
- Validates category-specific conditional fields
- Saves files to `server/uploads/` directory
- Supports both MongoDB (primary) and SQLite (fallback) storage
- Returns: 201 status with application data on success

**GET /api/applications**
- Retrieves all applications sorted by created date (descending)
- Returns applications in standardized JSON format
- Supports both MongoDB and SQLite backends

**GET /api/applications/:id**
- Retrieves specific application by ID
- Returns full application data including all 6 sections

**PATCH /api/applications/:id**
- Updates application status (submitted/under_review/shortlisted/approved/rejected)
- Updates review notes for internal tracking
- Returns updated application data

**DELETE /api/applications/:id**
- Removes application from database
- Returns success confirmation

**GET /api/applications/stats/summary**
- Returns application statistics
- Provides counts by category (Air/Water/Land)
- Provides counts by status (all 5 statuses)
- Includes total count and last updated timestamp

#### 3. **Database Schema** (`server/src/database.ts`)
SQLite fallback table with same structure as MongoDB model:
- All application fields normalized to snake_case
- Automatic timestamp tracking (created_at, updated_at)
- Status field with default 'submitted'

### Validation Logic

**Required Fields by Section:**

Section 1:
- ✓ solutionTitle
- ✓ category
- ✓ implementationReadiness
- ✓ teamComposition (optional)

Section 2:
- ✓ mechanismOfAction
- ✓ noveltyDescription
- ✓ deploymentStatus
- ✓ targetPollutants (if Air/Water)
- ✓ wasteType (if Land)
- ✓ traceabilityType (if Land)

Section 3:
- ✓ baselinePlan
- ✓ controlStrategy

Section 4:
- ✓ totalCostOfOwnership
- ✓ unitCostOfImpact
- ✓ regulatoryCompliance
- ✓ scalability
- ✓ policyAlignment

**Validation Rules:**
- All required fields must be non-empty strings
- URLs must be valid format
- File types restricted to: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP
- File size limit: 10MB per file
- Category-specific validation enforced at form and API level

## User Workflow

### Submitting an Application

1. Click "New Application" button in header
2. Navigate through 6 sections using Next/Previous buttons
3. Fill all required fields (marked with *)
4. For each section:
   - Review error messages in real-time
   - Correct any validation errors
   - Proceed when validation passes
5. In Section 6, review all prior awards info
6. Click "Submit Application" on final section
7. Success message confirms submission
8. Application appears in Applications view

### Reviewing Applications

1. Click "Applications" in sidebar or view
2. View dashboard with:
   - Total applications count
   - Category breakdown (Air/Water/Land with colors and icons)
   - Status breakdown (Approved/Rejected counts)
3. Use filters and search to find specific applications
4. Toggle between Cards and Table views
5. Click any application to open detail drawer
6. In drawer:
   - Review all 6 sections with organized content
   - View uploaded files with download links
   - Change application status
   - Add/update review notes
   - Save changes

## File Structure

```
components/
├── ZeroPrizeApplicationForm.tsx     [NEW] - Complete 6-section submission form
├── ApplicationsTable.tsx             - Dashboard and detail view
└── [other components]

server/src/
├── routes/
│   └── applications.ts [UPDATED]    - Added stats endpoint
├── models/
│   └── Application.ts               - MongoDB schema
├── database.ts                       - SQLite schema and management
└── [other server code]

App.tsx [UPDATED]                     - Added form view routing
```

## API Usage Examples

### Submit Application
```bash
curl -X POST http://localhost:3001/api/applications \
  -F "solutionTitle=Air Monitor Pro" \
  -F "category=Air Pollution" \
  -F "mechanismOfAction=Uses IoT sensors..." \
  -F "noveltyDescription=Real-time monitoring..." \
  # ... other fields ...
  -F "deploymentMappingFile=@map.pdf"
```

### Get All Applications
```bash
curl http://localhost:3001/api/applications
```

### Get Application Statistics
```bash
curl http://localhost:3001/api/applications/stats/summary
```

Response:
```json
{
  "total": 45,
  "categoryStats": {
    "Air Pollution": 15,
    "Water Pollution": 20,
    "Land Pollution": 10
  },
  "statusStats": {
    "submitted": 30,
    "under_review": 10,
    "shortlisted": 3,
    "approved": 2,
    "rejected": 0
  },
  "lastUpdated": "2026-02-20T10:30:00.000Z"
}
```

### Update Application Status
```bash
curl -X PATCH http://localhost:3001/api/applications/123 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "reviewNotes": "Excellent innovation potential"
  }'
```

## Category-Specific Features

### Air Pollution Applications
- Requires target pollutants specification
- Monitors specific air quality metrics
- Deployment status tracking for sensor networks

### Water Pollution Applications
- Identifies target pollutants (e.g., heavy metals, plastics)
- Water quality parameter tracking
- Impact reduction expectations

### Land Pollution Applications
- Specifies waste type (plastic, electronic, hazardous, etc.)
- Digital traceability approach selection:
  - GPS: Real-time location tracking
  - QR: Code-based traceability
  - Barcode: Traditional barcode tracking

## Error Handling

**Form Validation Errors:**
- Real-time field-level validation with visual feedback
- Red border and background on invalid fields
- Clear error messages below each field
- Section navigation blocked until section validates

**Submission Errors:**
- File too large: Returns error message
- Invalid file type: Returns error message  
- Network failure: Displays connection error
- Database error: Generic error message to user

**Recovery:**
- All form data persists during form session
- Can navigate between sections freely
- Can fix errors and resubmit

## Display Features

### Dashboard Cards
- Category icons: 💨 (Air), 💧 (Water), 🌱 (Land)
- Status badges with color coding:
  - Submitted: Blue
  - Under Review: Orange
  - Shortlisted: Cyan
  - Approved: Green
  - Rejected: Red

### Application Cards
- Show solution title, category, status
- Display key metrics (readiness, deployment, cost, scalability)
- Preview mechanism of action text
- Show team composition and creation date
- Indicate if files are attached

### Detail Drawer
- Left-aligned, modal overlay
- 6 section tabs for easy navigation
- Review notes section at bottom
- Status control buttons
- File download links
- Timestamps

## Performance Considerations

- Applications loaded on-demand in view
- Filter and search are client-side for instant feedback
- File uploads processed server-side with size validation
- Database queries optimized with proper status indexing
- Dual database support (MongoDB primary, SQLite fallback)

## Security Measures

- File type whitelist: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, ZIP
- File size limited to 10MB
- Uploaded files stored server-side, not user-accessible
- File paths sanitized to prevent directory traversal
- Multipart form validation on both client and server
- Status enum validation prevents invalid status values

## Testing Checklist

- [ ] Fill out all 6 sections with required fields
- [ ] Verify conditional fields for each category
- [ ] Test validation errors prevent submission
- [ ] Upload files and confirm display
- [ ] Submit application successfully
- [ ] Verify application appears in dashboard
- [ ] Test filtering by category
- [ ] Test filtering by status
- [ ] Test search functionality
- [ ] Open application detail drawer
- [ ] Test status update functionality
- [ ] Test review notes save
- [ ] Download attached files
- [ ] Verify statistics endpoint returns correct counts
- [ ] Test SQLite fallback (disable MongoDB)
- [ ] Test mobile responsiveness

## Future Enhancements

- PDF export of application
- Application duplication for similar solutions
- Bulk status updates
- Email notifications on status changes
- Advanced search with Boolean operators
- Application templates for common solution types
- Integration with external impact measurement tools
- Analytics dashboard for reviewers
- User authentication per application
