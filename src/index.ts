import { startHourlyJob } from './jobs/hourly.js';
import { config } from './config.js';

console.log('WB Tariffs Service starting...');
console.log('SHEET_IDS:', config.sheets.sheetIds.length ? `${config.sheets.sheetIds.length} configured` : '(none)');
console.log('MOCK_MODE:', config.mockMode);

startHourlyJob();
