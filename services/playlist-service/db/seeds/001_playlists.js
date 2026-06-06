const playlistId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const userId = "11111111-1111-4111-8111-111111111111";

export async function seed(knex) {
  await knex("playlist_song").del();
  await knex("playlists").del();

  await knex("playlists").insert([
    {
      id: playlistId,
      user_id: userId,
      name: "Daily Mix",
      description: "Nhung bai hat nghe hang ngay",
      is_public: true
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
      user_id: "22222222-2222-4222-8222-222222222222",
      name: "Private Study",
      description: "Danh sach rieng tu de hoc bai",
      is_public: false
    }
  ]);

  await knex("playlist_song").insert([
    {
      playlist_id: playlistId,
      song_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      order_number: 1
    },
    {
      playlist_id: playlistId,
      song_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
      order_number: 2
    }
  ]);
}
