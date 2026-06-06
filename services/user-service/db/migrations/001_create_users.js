export async function up(knex) {
  await knex.schema.createTable("users", (table) => {
    table.uuid("id").primary();
    table.string("full_name", 150).notNullable();
    table.string("email", 150).notNullable().unique();
    table.string("password_hash", 255).notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists("users");
}
