export async function up(knex) {
  await knex.schema.createTable("playlists", (table) => {
    table.uuid("id").primary();
    table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("name", 150).notNullable();
    table.text("description");
    table.boolean("is_public").notNullable().defaultTo(false);
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.index(["user_id"]);
    table.index(["is_public"]);
  });

  await knex.schema.createTable("playlist_song", (table) => {
    table.uuid("playlist_id").notNullable().references("id").inTable("playlists").onDelete("CASCADE");
    table.uuid("song_id").notNullable().references("id").inTable("songs").onDelete("CASCADE");
    table.integer("order_number").notNullable();
    table.primary(["playlist_id", "song_id"]);
    table.index(["playlist_id", "order_number"]);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists("playlist_song");
  await knex.schema.dropTableIfExists("playlists");
}
