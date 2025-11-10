# CSV Runner DashboardThis is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).



A Next.js application for uploading, analyzing, and visualizing running data from CSV files. Built with Next.js 15, TypeScript, MongoDB, shadcn/ui, and Recharts.## Getting Started



## FeaturesFirst, run the development server:



✅ **CSV Upload & Validation**```bash

- Parse CSV files with automatic header detectionnpm run dev

- Validate data types and formats# or

- Comprehensive error reporting with row-level detailsyarn dev

- Support for multiple date formats (YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY)# or

pnpm dev

✅ **Data Visualizations**# or

- Overall running activity timeline (line chart)bun dev

- Per-person activity views (bar/line charts)```

- Interactive person selector

- Multiple chart typesOpen [http://localhost:3000](http://localhost:3000) with your browser to see the result.



✅ **Metrics & Statistics**You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

- Overall metrics: average, min, max, total miles

- Per-person breakdown with detailed statisticsThis project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

- Summary cards with visual indicators

- Comprehensive statistics table## Learn More



✅ **Error Handling**To learn more about Next.js, take a look at the following resources:

- Invalid CSV format detection

- Missing headers validation- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.

- Data type validation (dates, numbers)- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

- Range validation (negative miles, unrealistic values)

- Detailed error messages with row/field informationYou can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!



## Technology Stack## Deploy on Vercel



- **Frontend**: Next.js 15 (App Router), React, TypeScriptThe easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)

- **Charts**: RechartsCheck out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

- **Database**: MongoDB with Mongoose ODM
- **CSV Parsing**: PapaParse
- **Styling**: Tailwind CSS

## Prerequisites

Before running this application, ensure you have:

- Node.js 18+ installed
- MongoDB installed and running locally (or a MongoDB Atlas connection string)

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd csv-runner-dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Create a `.env.local` file in the project root:
   ```env
   MONGODB_URI=mongodb://localhost:27017/csv-runner-dashboard
   ```
   
   Or use MongoDB Atlas:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/csv-runner-dashboard?retryWrites=true&w=majority
   ```

4. **Ensure MongoDB is running:**
   
   For local MongoDB:
   ```bash
   # On Windows (if installed as service, it should already be running)
   # Check services or start manually:
   mongod
   ```

## Running the Application

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

3. **Upload a CSV file:**
   - Click "Choose File" and select a CSV file
   - Click "Upload" to process the file
   - View the visualizations and metrics

## CSV File Format

### Required Headers (case-insensitive)
- `date` - The date of the run
- `person` - The name of the person
- `miles` - The distance run in miles

### Example CSV (`sample-data.csv` included in project):

```csv
date,person,miles
2024-01-01,John Smith,5.2
2024-01-01,Jane Doe,3.5
2024-01-02,John Smith,6.0
2024-01-02,Jane Doe,4.2
2024-01-03,Mike Johnson,7.5
```

### Validation Rules

1. **Date Field:**
   - Required
   - Supported formats:
     - ISO format: `YYYY-MM-DD` (e.g., `2024-01-15`)
     - US format: `MM/DD/YYYY` (e.g., `01/15/2024`)
     - European format: `DD/MM/YYYY` (e.g., `15/01/2024`)

2. **Person Field:**
   - Required
   - Any text value
   - Whitespace is trimmed

3. **Miles Field:**
   - Required
   - Must be a valid number
   - Cannot be negative
   - Maximum value: 1000 (unrealistic values are flagged)

### Sample Data

A sample CSV file (`sample-data.csv`) is included in the project root with 25 running records for three people. Use this file to test the application.

## Application Features

### 1. CSV Upload
- **Location**: Top of the dashboard
- **Features**:
  - File selection with `.csv` validation
  - Real-time upload progress
  - Success/error notifications
  - Detailed validation error reporting

### 2. Overall View Tab
- **Metrics Cards**: Display overall average, total, max, and min miles
- **Activity Chart**: Line chart showing total miles run per day across all participants

### 3. Per Person View Tab
- **Person Selector**: Dropdown to view specific person or all people
- **Chart Type Toggle**: Switch between bar and line charts (individual view)
- **Total Miles Chart**: Bar chart showing total miles per person
- **Individual Timeline**: Detailed activity timeline for selected person
- **Statistics Table**: Complete breakdown of metrics for each person

### 4. Statistics Tab
- **Overall Metrics**: Summary cards with key statistics
- **Per-Person Table**: Detailed table with columns:
  - Person name
  - Total miles
  - Number of runs
  - Average per run
  - Minimum miles
  - Maximum miles

## Error Handling

The application provides comprehensive error handling:

### Upload Errors
- **Missing File**: "No file provided"
- **Wrong File Type**: "File must be a CSV file"
- **Invalid Headers**: Shows which headers are missing
- **Parsing Errors**: Details from CSV parser

### Validation Errors
Displays row-by-row validation errors with:
- Row number
- Field name
- Invalid value
- Error message

Example:
```
Row 5, Field: date
Value: "invalid-date" - Invalid date format. Use YYYY-MM-DD, MM/DD/YYYY, or DD/MM/YYYY
```

### API Errors
- Connection errors to MongoDB
- Database operation failures
- Detailed error messages in development

## Project Structure

```
csv-runner-dashboard/
├── app/
│   ├── api/
│   │   ├── upload/route.ts      # CSV upload endpoint
│   │   ├── records/route.ts     # Fetch all records
│   │   └── metrics/route.ts     # Calculate metrics
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main page
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── CSVUpload.tsx            # CSV upload component
│   ├── Dashboard.tsx            # Main dashboard
│   ├── MetricsCards.tsx         # Metrics display cards
│   ├── OverallChart.tsx         # Overall activity chart
│   ├── PerPersonChart.tsx       # Per-person charts
│   └── PersonMetricsTable.tsx   # Statistics table
├── lib/
│   ├── csv-validator.ts         # CSV validation logic
│   ├── mongodb.ts               # MongoDB connection
│   └── utils.ts                 # Utility functions
├── models/
│   └── RunRecord.ts             # Mongoose model
├── sample-data.csv              # Sample CSV file
├── .env.local                   # Environment variables
└── README.md                    # This file
```

## API Endpoints

### POST `/api/upload`
Upload and process CSV file
- **Body**: FormData with file
- **Response**: Success message with record count or validation errors

### GET `/api/records`
Fetch all running records
- **Response**: Array of records with id, date, person, miles

### GET `/api/metrics`
Get calculated metrics
- **Response**: Overall and per-person metrics

## Database Schema

### RunRecord Model
```typescript
{
  date: Date,        // Date of the run
  person: String,    // Person's name
  miles: Number,     // Miles run (min: 0)
  createdAt: Date    // Record creation timestamp
}
```

Indexes:
- `{ person: 1, date: 1 }` - For efficient person-based queries

## Acceptance Checklist

✅ **Sample CSV + Instructions**
- `sample-data.csv` included in project root
- Comprehensive instructions in this README
- Format specifications and validation rules documented

✅ **Overall and Per-Person Charts/Views**
- Overall timeline chart showing all activity
- Per-person total miles bar chart
- Individual person timeline with switchable chart types
- Interactive person selector
- Multiple visualization options

✅ **Metrics Computed Correctly**
- Overall metrics: average, min, max, total, count
- Per-person metrics: average, min, max, total, count
- Metrics displayed in cards and tables
- Real-time calculation after upload

✅ **Error Handling for Invalid CSV**
- Header validation
- Row-level data validation
- Date format validation
- Number validation (type, range)
- Detailed error reporting with row/field/value information
- User-friendly error messages

## Development

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Linting
```bash
npm run lint
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or check Windows Services
- Verify connection string in `.env.local`
- Check network access (for MongoDB Atlas)

### CSV Upload Failures
- Verify CSV has correct headers: `date`, `person`, `miles`
- Check date formats match supported patterns
- Ensure miles values are valid numbers
- Check for special characters or encoding issues

### Chart Not Displaying
- Ensure data has been uploaded successfully
- Check browser console for errors
- Verify records exist in database

## License

MIT

## Author

Created By Kathirvel S for Daynt Tech Services LLP internship assignment.
