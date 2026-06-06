import bcrypt from "bcryptjs";

const users = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    full_name: "Nguyen An",
    email: "an@example.com",
    password: "123456"
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    full_name: "Tran Binh",
    email: "binh@example.com",
    password: "123456"
  }
];

export async function seed(knex) {
  await knex("users").del();
  await knex("users").insert(
    users.map((user) => ({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      password_hash: bcrypt.hashSync(user.password, 10)
    }))
  );
}
