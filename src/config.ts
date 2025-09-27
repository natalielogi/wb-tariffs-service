import 'dotenv/config';

export const config = {
  wbToken: process.env.WB_API_TOKEN || '',
  mockMode: String(process.env.MOCK_MODE || '').toLowerCase() === 'true',
  cron: process.env.CRON_SCHEDULE || '0 * * * *',
  tz: process.env.TZ || 'Europe/Moscow',
  db: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: +(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: process.env.POSTGRES_DB || 'postgres',
  },
  sheets: {
    sheetIds: (process.env.SHEET_IDS || '').split(',').map(s => s.trim()).filter(Boolean),
    tab: process.env.SHEET_TAB || 'stocks_coefs',
    sortBy: (process.env.SORT_BY_COEF_FIELD || 'boxDeliveryCoefExpr') as 'boxDeliveryCoefExpr' | 'boxDeliveryMarketplaceCoefExpr' | 'boxStorageCoefExpr',
  },
};
