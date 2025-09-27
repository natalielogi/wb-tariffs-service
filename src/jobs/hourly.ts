import cron from 'node-cron';
import { config } from '../config.js';
import { fetchBoxTariffs, mockBoxTariffs } from '../services/wb.js';
import { upsertBoxTariffs, getBoxTariffsForDate } from '../services/storeTariffs.js';
import { pushToSheets } from '../services/sheets.js';

function todayISO(): string {
  const d = new Date();
  // Use local timezone of container (TZ) for "today"
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startHourlyJob() {
  console.log(`[job] Scheduling '${config.cron}' (TZ=${config.tz})`);

  cron.schedule(config.cron, async () => {
    const dateISO = todayISO();
    try {
      const payload = (config.mockMode || !config.wbToken)
        ? mockBoxTariffs(dateISO)
        : await fetchBoxTariffs(dateISO, config.wbToken);

      const rows = await upsertBoxTariffs(dateISO, payload);
      console.log(`[job] Upserted ${rows.length} rows for ${dateISO}`);

      // Get a fresh snapshot from DB (in case of triggers/rounding/etc.)
      const snapshot = await getBoxTariffsForDate(dateISO);

      await pushToSheets(snapshot, {
        sheetIds: config.sheets.sheetIds,
        tabName: config.sheets.tab,
        sortBy: ({
          boxDeliveryCoefExpr: 'box_delivery_coef_expr',
          boxDeliveryMarketplaceCoefExpr: 'box_delivery_marketplace_coef_expr',
          boxStorageCoefExpr: 'box_storage_coef_expr',
        } as const)[config.sheets.sortBy] as any,
      });

    } catch (e) {
      console.error('[job] Error in hourly run:', e);
    }
  }, { timezone: config.tz });
}
