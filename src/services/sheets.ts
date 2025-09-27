import { google } from 'googleapis';
import type { BoxTariffRow } from '../types.js';

function getAuth() {
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  });
  return auth;
}

export type SheetsUpdateOptions = {
  sheetIds: string[];
  tabName: string;
  sortBy: keyof Pick<BoxTariffRow, 'box_delivery_coef_expr' | 'box_delivery_marketplace_coef_expr' | 'box_storage_coef_expr'>;
};

export async function pushToSheets(rows: BoxTariffRow[], opts: SheetsUpdateOptions) {
  if (!opts.sheetIds.length) {
    console.warn('[sheets] SHEET_IDS not set — skipping Google Sheets sync');
    return;
  }
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const sorted = [...rows].sort((a,b) => {
    const av = (a[opts.sortBy] ?? Number.POSITIVE_INFINITY) as number;
    const bv = (b[opts.sortBy] ?? Number.POSITIVE_INFINITY) as number;
    return av - bv;
  });

  const header = [
    'date',
    'warehouseName',
    'geoName',
    'boxDeliveryCoefExpr',
    'boxDeliveryBase',
    'boxDeliveryLiter',
    'boxDeliveryMarketplaceCoefExpr',
    'boxDeliveryMarketplaceBase',
    'boxDeliveryMarketplaceLiter',
    'boxStorageCoefExpr',
    'boxStorageBase',
    'boxStorageLiter',
    'dtNextBox',
    'dtTillMax',
  ];

  const values = [header, ...sorted.map(r => [
    r.for_date,
    r.warehouse_name,
    r.geo_name,
    r.box_delivery_coef_expr,
    r.box_delivery_base,
    r.box_delivery_liter,
    r.box_delivery_marketplace_coef_expr,
    r.box_delivery_marketplace_base,
    r.box_delivery_marketplace_liter,
    r.box_storage_coef_expr,
    r.box_storage_base,
    r.box_storage_liter,
    r.dt_next_box,
    r.dt_till_max,
  ])];

  for (const sheetId of opts.sheetIds) {
    const range = `${opts.tabName}!A1`;
    try {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: sheetId,
        requestBody: {
          requests: [{
            addSheet: { properties: { title: opts.tabName } }
          }]
        }
      });
      console.log(`[sheets] Created tab '${opts.tabName}' in ${sheetId}`);
    } catch (e: any) {
    }

    await sheets.spreadsheets.values.clear({
      spreadsheetId: sheetId,
      range: `${opts.tabName}!A:Z`
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range,
      valueInputOption: 'RAW',
      requestBody: { values }
    });

    console.log(`[sheets] Updated ${sheetId}:${opts.tabName} with ${sorted.length} rows (sorted by ${opts.sortBy})`);
  }
}
