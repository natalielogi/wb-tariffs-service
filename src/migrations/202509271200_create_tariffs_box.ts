import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('tariffs_box', (t) => {
    t.increments('id').primary();
    t.date('for_date').notNullable(); 
    t.string('warehouse_name').notNullable();
    t.string('geo_name').nullable();

    t.decimal('box_delivery_base', 10, 2).nullable();
    t.decimal('box_delivery_liter', 10, 2).nullable();
    t.integer('box_delivery_coef_expr').nullable();

    t.decimal('box_delivery_marketplace_base', 10, 2).nullable();
    t.decimal('box_delivery_marketplace_liter', 10, 2).nullable();
    t.integer('box_delivery_marketplace_coef_expr').nullable();

    t.decimal('box_storage_base', 10, 4).nullable();
    t.decimal('box_storage_liter', 10, 4).nullable();
    t.integer('box_storage_coef_expr').nullable();

    t.date('dt_next_box').nullable();
    t.date('dt_till_max').nullable();

    t.timestamps(true, true);

    t.unique(['for_date', 'warehouse_name']);
    t.index(['for_date']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('tariffs_box');
}
