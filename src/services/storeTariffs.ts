import { knex } from "../db/knex.js";
import { parseRusNumber, parseIntSafe } from "../utils/number.js";
import type { BoxTariffsApi, BoxTariffRow } from "../types.js";
import { normalizeWBDate } from "../utils/date.js";

export async function upsertBoxTariffs(
  forDateISO: string,
  payload: BoxTariffsApi
): Promise<BoxTariffRow[]> {
  const { dtNextBox, dtTillMax, warehouseList } = payload.response.data;

  const rows: BoxTariffRow[] = warehouseList.map((w) => ({
    for_date: forDateISO,
    warehouse_name: w.warehouseName,
    geo_name: w.geoName ?? null,
    box_delivery_base: parseRusNumber(w.boxDeliveryBase),
    box_delivery_liter: parseRusNumber(w.boxDeliveryLiter),
    box_delivery_coef_expr: parseIntSafe(w.boxDeliveryCoefExpr),
    box_delivery_marketplace_base: parseRusNumber(w.boxDeliveryMarketplaceBase),
    box_delivery_marketplace_liter: parseRusNumber(
      w.boxDeliveryMarketplaceLiter
    ),
    box_delivery_marketplace_coef_expr: parseIntSafe(
      w.boxDeliveryMarketplaceCoefExpr
    ),
    box_storage_base: parseRusNumber(w.boxStorageBase),
    box_storage_liter: parseRusNumber(w.boxStorageLiter),
    box_storage_coef_expr: parseIntSafe(w.boxStorageCoefExpr),
    dt_next_box: normalizeWBDate(dtNextBox),
    dt_till_max: normalizeWBDate(dtTillMax),
  }));

  for (const r of rows) {
    await knex("tariffs_box")
      .insert(r)
      .onConflict(["for_date", "warehouse_name"])
      .merge({
        ...r,
        updated_at: knex.fn.now(),
      });
  }
  return rows;
}

export async function getBoxTariffsForDate(
  forDateISO: string
): Promise<BoxTariffRow[]> {
  const rows = await knex("tariffs_box")
    .where({ for_date: forDateISO })
    .orderBy("warehouse_name", "asc");
  return rows;
}
