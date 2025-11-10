# Quick Start Guide

## Step 1: MongoDB Setup

### Option A: MongoDB Atlas (Cloud - Recommended for Quick Start)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a free cluster (M0 Sandbox)
4. Click "Connect" on your cluster
5. Choose "Connect your application"
6. Copy the connection string
7. Update `.env.local`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/csv-runner-dashboard?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your credentials

### Option B: Local MongoDB (Windows)

1. Download MongoDB Community Server from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Install with default settings
3. MongoDB should start automatically as a Windows Service
4. Verify it's running:
   - Open Services (Win + R, type `services.msc`)
   - Look for "MongoDB Server"
   - Ensure it's "Running"
5. Your `.env.local` should already have:
   ```
   MONGODB_URI=mongodb://localhost:27017/csv-runner-dashboard
   ```

## Step 2: Run the Application

```bash
# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 3: Test with Sample Data

1. Use the included `sample-data.csv` file
2. Click "Choose File" and select `sample-data.csv`
3. Click "Upload"
4. View the visualizations!

## Step 4: Test Error Handling

1. Use the included `sample-invalid.csv` file
2. Upload it to see validation errors
3. The app will show specific errors for:
   - Invalid date formats (row 2)
   - Missing person name (row 3)
   - Negative miles (row 4)
   - Invalid number format (row 5)
   - Unrealistic values (row 6)

## Troubleshooting

### "Failed to connect to MongoDB"
- **Atlas**: Check your IP is whitelisted in Network Access
- **Local**: Ensure MongoDB service is running
- Verify connection string in `.env.local`

### Charts not showing
- Check browser console for errors
- Ensure MongoDB is connected
- Verify data was uploaded successfully

### Port 3000 already in use
```bash
# Use a different port
npm run dev -- -p 3001
```

## Features to Try

1. **Upload Data**: Use sample CSV files
2. **View Overall Stats**: Check the "Overview" tab
3. **Per-Person Analysis**: Switch to "Per Person" tab
4. **Filter by Person**: Use the dropdown to view individual runners
5. **Statistics Table**: See detailed metrics in "Statistics" tab
6. **Error Validation**: Try uploading invalid CSV files

Enjoy exploring the CSV Runner Dashboard! 🏃‍♂️📊
