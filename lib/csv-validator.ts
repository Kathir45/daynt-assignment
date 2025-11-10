export interface CSVRow {
  date: string;
  person: string;
  miles: string;
}

export interface ParsedRow {
  date: Date;
  person: string;
  miles: number;
}

export interface ValidationError {
  row: number;
  field: string;
  value: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  data: ParsedRow[];
}

export function validateCSVHeaders(headers: string[]): { isValid: boolean; message?: string } {
  const requiredHeaders = ['date', 'person', 'miles'];
  const normalizedHeaders = headers.map(h => h.toLowerCase().trim());

  const missingHeaders = requiredHeaders.filter(
    required => !normalizedHeaders.includes(required)
  );

  if (missingHeaders.length > 0) {
    return {
      isValid: false,
      message: `Missing required headers: ${missingHeaders.join(', ')}. Expected headers: date, person, miles`,
    };
  }

  return { isValid: true };
}

export function parseDate(dateString: string): Date | null {
  // Try different date formats
  const formats = [
    // ISO format: YYYY-MM-DD
    /^\d{4}-\d{2}-\d{2}$/,
    // US format: MM/DD/YYYY
    /^\d{1,2}\/\d{1,2}\/\d{4}$/,
    // European format: DD/MM/YYYY
    /^\d{1,2}\/\d{1,2}\/\d{4}$/,
  ];

  const trimmed = dateString.trim();
  
  // Try parsing with Date constructor
  const parsed = new Date(trimmed);
  
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  return null;
}

export function validateAndParseCSV(rows: CSVRow[]): ValidationResult {
  const errors: ValidationError[] = [];
  const data: ParsedRow[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +2 because index is 0-based and row 1 is headers

    // Validate date
    if (!row.date || row.date.trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'date',
        value: row.date,
        message: 'Date is required',
      });
    } else {
      const parsedDate = parseDate(row.date);
      if (!parsedDate) {
        errors.push({
          row: rowNumber,
          field: 'date',
          value: row.date,
          message: 'Invalid date format. Use YYYY-MM-DD, MM/DD/YYYY, or DD/MM/YYYY',
        });
      } else {
        // Validate person
        if (!row.person || row.person.trim() === '') {
          errors.push({
            row: rowNumber,
            field: 'person',
            value: row.person,
            message: 'Person name is required',
          });
        }

        // Validate miles
        const miles = parseFloat(row.miles);
        if (isNaN(miles)) {
          errors.push({
            row: rowNumber,
            field: 'miles',
            value: row.miles,
            message: 'Miles must be a valid number',
          });
        } else if (miles < 0) {
          errors.push({
            row: rowNumber,
            field: 'miles',
            value: row.miles,
            message: 'Miles cannot be negative',
          });
        } else if (miles > 1000) {
          errors.push({
            row: rowNumber,
            field: 'miles',
            value: row.miles,
            message: 'Miles value seems unrealistic (> 1000)',
          });
        }

        // If no errors for this row, add to valid data
        if (
          parsedDate &&
          row.person &&
          row.person.trim() !== '' &&
          !isNaN(miles) &&
          miles >= 0 &&
          miles <= 1000
        ) {
          data.push({
            date: parsedDate,
            person: row.person.trim(),
            miles: miles,
          });
        }
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    data,
  };
}

export interface Metrics {
  average: number;
  min: number;
  max: number;
  total: number;
  count: number;
}

export function calculateMetrics(miles: number[]): Metrics {
  if (miles.length === 0) {
    return {
      average: 0,
      min: 0,
      max: 0,
      total: 0,
      count: 0,
    };
  }

  const total = miles.reduce((sum, m) => sum + m, 0);
  const average = total / miles.length;
  const min = Math.min(...miles);
  const max = Math.max(...miles);

  return {
    average: Math.round(average * 100) / 100,
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    total: Math.round(total * 100) / 100,
    count: miles.length,
  };
}

export interface PersonMetrics extends Metrics {
  person: string;
}

export function calculatePerPersonMetrics(data: ParsedRow[]): PersonMetrics[] {
  const personMap = new Map<string, number[]>();

  data.forEach(row => {
    if (!personMap.has(row.person)) {
      personMap.set(row.person, []);
    }
    personMap.get(row.person)!.push(row.miles);
  });

  const metrics: PersonMetrics[] = [];
  personMap.forEach((miles, person) => {
    metrics.push({
      person,
      ...calculateMetrics(miles),
    });
  });

  return metrics.sort((a, b) => b.total - a.total);
}
