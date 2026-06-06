const songs = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    title: "Morning Lights",
    artist: "Media For You Band",
    duration_seconds: 213,
    genre: "Pop",
    audio_url: "https://cdn.example.com/audio/morning-lights.mp3"
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
    title: "City Walk",
    artist: "Linh Tran",
    duration_seconds: 188,
    genre: "Indie",
    audio_url: "https://cdn.example.com/audio/city-walk.mp3"
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
    title: "Night Coding",
    artist: "XDPM Beats",
    duration_seconds: 242,
    genre: "Lo-fi",
    audio_url: "https://cdn.example.com/audio/night-coding.mp3"
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
    title: "Ocean Signal",
    artist: "Blue Room",
    duration_seconds: 260,
    genre: "Electronic",
    audio_url: "https://cdn.example.com/audio/ocean-signal.mp3"
  },
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5",
    title: "Green Campus",
    artist: "Hoang Minh",
    duration_seconds: 201,
    genre: "Acoustic",
    audio_url: "https://cdn.example.com/audio/green-campus.mp3"
  }
];

export async function seed(knex) {
  await knex("songs").del();
  await knex("songs").insert(songs);
}
