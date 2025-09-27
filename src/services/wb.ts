import axios from 'axios';
import { z } from 'zod';
import type { BoxTariffsApi } from '../types.js';

const WB_BASE = 'https://common-api.wildberries.ru/api/v1';

const BoxTariffsSchema = z.object({
  response: z.object({
    data: z.object({
      dtNextBox: z.string(),
      dtTillMax: z.string(),
      warehouseList: z.array(z.object({
        boxDeliveryBase: z.string().optional(),
        boxDeliveryCoefExpr: z.string().optional(),
        boxDeliveryLiter: z.string().optional(),
        boxDeliveryMarketplaceBase: z.string().optional(),
        boxDeliveryMarketplaceCoefExpr: z.string().optional(),
        boxDeliveryMarketplaceLiter: z.string().optional(),
        boxStorageBase: z.string().optional(),
        boxStorageCoefExpr: z.string().optional(),
        boxStorageLiter: z.string().optional(),
        geoName: z.string().optional(),
        warehouseName: z.string(),
      })),
    }),
  }),
});

export async function fetchBoxTariffs(dateISO: string, token: string): Promise<BoxTariffsApi> {
  const url = `${WB_BASE}/tariffs/box?date=${encodeURIComponent(dateISO)}`;

  try {
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    });
    const parsed = BoxTariffsSchema.parse(res.data);
    return parsed;
  } catch (e: any) {
    const status = e?.response?.status;
    if (status === 401 || status === 403) {
      const res2 = await axios.get(url, {
        headers: { Authorization: token },
        timeout: 15000,
      });
      const parsed = BoxTariffsSchema.parse(res2.data);
      return parsed;
    }
    throw e;
  }
}

export function mockBoxTariffs(dateISO: string): BoxTariffsApi {
  return {
    response: {
      data: {
        dtNextBox: dateISO,
        dtTillMax: dateISO,
        warehouseList: [
          {
            boxDeliveryBase: "48",
            boxDeliveryCoefExpr: "160",
            boxDeliveryLiter: "11,2",
            boxDeliveryMarketplaceBase: "40",
            boxDeliveryMarketplaceCoefExpr: "125",
            boxDeliveryMarketplaceLiter: "11",
            boxStorageBase: "0,14",
            boxStorageCoefExpr: "115",
            boxStorageLiter: "0,07",
            geoName: "ЦФО",
            warehouseName: "Коледино"
          },
          {
            boxDeliveryBase: "50",
            boxDeliveryCoefExpr: "140",
            boxDeliveryLiter: "11,0",
            boxDeliveryMarketplaceBase: "41",
            boxDeliveryMarketplaceCoefExpr: "120",
            boxDeliveryMarketplaceLiter: "10,8",
            boxStorageBase: "0,12",
            boxStorageCoefExpr: "110",
            boxStorageLiter: "0,06",
            geoName: "ПФО",
            warehouseName: "Казань"
          },
          {
            boxDeliveryBase: "55",
            boxDeliveryCoefExpr: "170",
            boxDeliveryLiter: "12,2",
            boxDeliveryMarketplaceBase: "42",
            boxDeliveryMarketplaceCoefExpr: "130",
            boxDeliveryMarketplaceLiter: "11,2",
            boxStorageBase: "0,15",
            boxStorageCoefExpr: "118",
            boxStorageLiter: "0,08",
            geoName: "СЗФО",
            warehouseName: "Санкт-Петербург"
          }
        ]
      }
    }
  }
}
