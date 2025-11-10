# CSV Runner Dashboard - Project Summary

## Overview
A full-stack web application for uploading, validating, and visualizing running data from CSV files. Built with modern technologies and best practices.

## ✅ Requirements Met

### 1. Parse CSV and Validate Headers/Types ✓
- **Implementation**: `lib/csv-validator.ts` + `app/api/upload/route.ts`
- **Features**:
  - Automatic header detection and validation
  - Case-insensitive header matching
  - Row-by-row data validation
  - Type checking (date, string, number)
  - Range validation (negative values, unrealistic numbers)
  - Multiple date format support (YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY)

### 2. Show Errors for Bad Input ✓
- **Implementation**: `components/CSVUpload.tsx`
- **Features**:
  - Detailed error messages with row numbers
  - Field-level error reporting
  - Visual error indicators
  - Scrollable error list for multiple issues
  - User-friendly error descriptions
  - Sample file: `sample-invalid.csv` for testing

### 3. Visualize Data (Overall + Per-Person) ✓
- **Overall View**: `components/OverallChart.tsx`
  - Line chart showing total miles per day
  - Aggregates all participants
  - Time-based visualization
  
- **Per-Person View**: `components/PerPersonChart.tsx`
  - Bar chart for total miles comparison
  - Individual timeline charts (bar/line toggle)
  - Interactive person selector
  - Multiple visualization modes

### 4. Metrics (Average, Min, Max) ✓
- **Overall Metrics**: `components/MetricsCards.tsx`
  - Average miles per run
  - Total miles
  - Maximum single run
  - Minimum single run
  - Total run count
  
- **Per-Person Metrics**: `components/PersonMetricsTable.tsx`
  - Individual statistics for each runner
  - Sortable table view
  - Comprehensive breakdown

### 5. MongoDB Database ✓
- **Implementation**: `lib/mongodb.ts` + `models/RunRecord.ts`
- **Features**:
  - Mongoose ODM for type safety
  - Connection caching for performance
  - Indexed queries for efficiency
  - Support for local and cloud MongoDB
  - Proper error handling

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **UI Library**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **API**: Next.js API Routes
- **Database**: MongoDB
- **ODM**: Mongoose
- **CSV Parser**: PapaParse

## Project Structure

```
csv-runner-dashboard/
├── app/
│   ├── api/
│   │   ├── upload/route.ts      # CSV upload & validation
│   │   ├── records/route.ts     # Fetch all records
│   │   └── metrics/route.ts     # Calculate statistics
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── CSVUpload.tsx            # File upload with validation
│   ├── Dashboard.tsx            # Main dashboard layout
│   ├── MetricsCards.tsx         # Statistics cards
│   ├── OverallChart.tsx         # Overall timeline chart
│   ├── PerPersonChart.tsx       # Per-person charts
│   └── PersonMetricsTable.tsx   # Statistics table
├── lib/
│   ├── csv-validator.ts         # Validation logic
│   ├── mongodb.ts               # DB connection
│   └── utils.ts                 # Utilities
├── models/
│   └── RunRecord.ts             # Mongoose schema
├── sample-data.csv              # Valid test data
├── sample-invalid.csv           # Invalid test data
├── .env.local                   # Environment variables
├── README.md                    # Full documentation
└── QUICK-START.md               # Quick setup guide
```

## Key Features

### 1. Robust CSV Validation
- Header presence check
- Required field validation
- Data type validation
- Format validation (dates)
- Range validation (numbers)
- Detailed error reporting

### 2. Interactive Visualizations
- Real-time chart updates
- Multiple chart types
- Interactive filters
- Responsive design
- Professional styling

### 3. Comprehensive Metrics
- Overall statistics
- Per-person breakdown
- Calculated averages
- Min/max tracking
- Run count tracking

### 4. Error Handling
- Upload errors
- Validation errors
- API errors
- Database errors
- User-friendly messages

### 5. Modern UI/UX
- Clean, professional design
- Responsive layout
- Loading states
- Success/error feedback
- Accessible components

## API Endpoints

### POST `/api/upload`
Upload and validate CSV file
```typescript
// Request: FormData with 'file'
// Response: { recordCount, records } or { error, errors }
```

### GET `/api/records`
Fetch all running records
```typescript
// Response: { records: Array<{ id, date, person, miles }> }
```

### GET `/api/metrics`
Get calculated statistics
```typescript
// Response: { 
//   overall: { average, min, max, total, count },
//   perPerson: Array<{ person, average, min, max, total, count }>
// }
```

## Sample Data

### Valid CSV (`sample-data.csv`)
- 25 records
- 3 people (John Smith, Jane Doe, Mike Johnson)
- 15 days of data
- Mixed running distances (3.2 - 9.0 miles)

### Invalid CSV (`sample-invalid.csv`)
Demonstrates all error types:
- Invalid date format
- Missing person name
- Negative miles
- Non-numeric miles
- Unrealistic values

## Testing the Application

### 1. Valid Upload
```bash
1. Upload sample-data.csv
2. View generated charts
3. Check metrics calculations
4. Switch between tabs
5. Select individual people
```

### 2. Invalid Upload
```bash
1. Upload sample-invalid.csv
2. Review error messages
3. Verify row numbers
4. Check field-specific errors
```

### 3. Date Format Support
Create test CSVs with different formats:
- `2024-01-15` (ISO)
- `01/15/2024` (US)
- `15/01/2024` (European)

## Acceptance Checklist

✅ **Sample CSV + Instructions**
- ✓ `sample-data.csv` included
- ✓ `sample-invalid.csv` for error testing
- ✓ `README.md` with comprehensive instructions
- ✓ `QUICK-START.md` for quick setup
- ✓ Format specifications documented
- ✓ Validation rules explained

✅ **Overall and Per-Person Charts/Views**
- ✓ Overall timeline chart (line chart)
- ✓ Per-person total comparison (bar chart)
- ✓ Individual person timeline (bar/line)
- ✓ Interactive person selector
- ✓ Multiple visualization modes
- ✓ Responsive design

✅ **Metrics Computed Correctly**
- ✓ Overall average calculation
- ✓ Overall min/max/total
- ✓ Per-person average calculation
- ✓ Per-person min/max/total
- ✓ Run count tracking
- ✓ Rounded to 2 decimal places
- ✓ Real-time updates

✅ **Error Handling for Invalid CSV**
- ✓ Missing file detection
- ✓ File type validation
- ✓ Header validation
- ✓ Date format validation
- ✓ Required field validation
- ✓ Number type validation
- ✓ Range validation
- ✓ Row-level error reporting
- ✓ Field-specific messages
- ✓ User-friendly display

## Setup Instructions

### Quick Start (5 minutes)
1. Install dependencies: `npm install`
2. Set up MongoDB (see QUICK-START.md)
3. Configure `.env.local`
4. Run: `npm run dev`
5. Upload `sample-data.csv`

### Production Build
```bash
npm run build
npm start
```

## Future Enhancements (Optional)

- [ ] Export data to CSV
- [ ] Date range filtering
- [ ] Data editing capabilities
- [ ] User authentication
- [ ] Multiple dataset support
- [ ] Advanced analytics
- [ ] PDF report generation
- [ ] Email notifications

## Performance Considerations

- Database connection caching
- Efficient MongoDB indexes
- Optimized React renders
- Lazy loading charts
- Build-time optimization
- Static generation where possible

## Security Considerations

- Input validation
- File type checking
- Size limits (default Next.js)
- MongoDB injection prevention (Mongoose)
- Environment variable protection
- CORS configuration

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## License

MIT

## Author

Created for Daynt Tech Services LLP Internship Assignment

## Submission Checklist

✅ All requirements implemented
✅ Sample CSV files included
✅ Comprehensive README
✅ Quick start guide
✅ Error handling tested
✅ Charts working correctly
✅ Metrics calculated accurately
✅ MongoDB integration complete
✅ Clean, professional code
✅ TypeScript types throughout
✅ Responsive design
✅ Production build successful

---

**Note**: Make sure MongoDB is running before starting the application!
