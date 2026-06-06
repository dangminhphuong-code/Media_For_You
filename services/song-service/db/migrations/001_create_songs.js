export async function up(knex) {
  await knex.schema.createTable("songs", (table) => {
    table.uuid("id").primary();
    table.string("title", 200).notNullable();
    table.string("artist", 150).notNullable();
    table.integer("duration_seconds").notNullable();
    table.string("genre", 80).notNullable();
    table.text("audio_url").notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.index(["genre"]);
    table.index(["created_at"]);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists("songs");
}
