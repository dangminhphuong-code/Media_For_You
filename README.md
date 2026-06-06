# Media For You - IA01

GraphQL API cho ung dung Media For You theo kien truc Microservices:

- `services/user-service`: dang ky, dang nhap, ho so ca nhan.
- `services/song-service`: danh sach bai hat, chi tiet bai hat, batch lay bai hat.
- `services/playlist-service`: CRUD playlist, public/private access control, them/xoa bai hat trong playlist.
- `services/graphql-server`: Apollo Server + Express, gateway duy nhat tai `/graphql`.
- `protos/`: hop dong gRPC giua cac service.

Port GraphQL server da dat theo yeu cau: `23061`.

## Yeu Cau Moi Truong

- Node.js 20+.
- Docker Desktop dang chay.
- PostgreSQL duoc chay bang Docker voi image `postgres:16-alpine`, host port `15432`.

## Cau Truc

```text
media-for-you-ia01/
  protos/
    user.proto
    song.proto
    playlist.proto
  services/
    user-service/
    song-service/
    playlist-service/
    graphql-server/
  docker-compose.yml
  package.json
  .env
```

## Chay He Thong

Tai thu muc goc `media-for-you-ia01`:

```bash
docker compose up -d db
npm install
npm run migrate
npm run seed
npm run dev
```

Neu gap loi `EADDRINUSE: address already in use`, nghia la lan chay truoc van dang giu port. Chay:

```powershell
Get-NetTCPConnection -LocalPort 50051,50052,50053,23061 -ErrorAction SilentlyContinue |
  Where-Object { $_.State -eq "Listen" } |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

Sau do chay lai:

```bash
npm run dev
```

GraphQL endpoint:

```text
http://localhost:23061/graphql
```

Database:

```text
localhost:15432
user: admin
password: 123456
database: media_for_you
```

Tai khoan seed:

```text
email: an@example.com
password: 123456
```

## Cach Test GraphQL

Co the dung Altair GraphQL Client, Postman hoac curl. Tat ca request gui toi:

```text
http://localhost:23061/graphql
```

### 1. Lay Danh Sach Bai Hat

```graphql
query {
  songs(page: 1, limit: 3) {
    items {
      id
      title
      artist
      durationSeconds
      genre
      audioUrl
      createdAt
    }
    pageInfo {
      page
      limit
      total
      totalPages
    }
  }
}
```

### 2. Dang Nhap

```graphql
mutation {
  login(email: "an@example.com", password: "123456") {
    token
    user {
      id
      fullName
      email
      createdAt
    }
  }
}
```

Copy `token` tra ve, sau do them header:

```text
Authorization: Bearer <token>
```

### 3. Xem Ho So Va Playlist Cua Minh

```graphql
query {
  me {
    id
    fullName
    email
    createdAt
  }
  myPlaylists {
    id
    userId
    name
    description
    isPublic
    createdAt
  }
}
```

### 4. Xem Playlist Cong Khai

```graphql
query {
  publicPlaylists(page: 1, limit: 10) {
    items {
      id
      userId
      name
      description
      isPublic
      createdAt
    }
    pageInfo {
      page
      limit
      total
      totalPages
    }
  }
}
```

### 5. Tao Playlist Ca Nhan

Can header `Authorization`.

```graphql
mutation {
  createPlaylist(
    name: "My Favorites"
    description: "Nhung bai hat yeu thich"
    isPublic: false
  ) {
    id
    userId
    name
    description
    isPublic
    createdAt
  }
}
```

### 6. Them Bai Hat Vao Playlist

Can header `Authorization`. Thay `playlistId` bang id playlist cua ban.

```graphql
mutation {
  addSongToPlaylist(
    playlistId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"
    songId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1"
  ) {
    id
    name
    isPublic
    songs {
      id
      title
      artist
    }
  }
}
```

### 7. Xoa Bai Hat Khoi Playlist

Can header `Authorization`.

```graphql
mutation {
  removeSongFromPlaylist(
    playlistId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"
    songId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1"
  ) {
    id
    name
    songs {
      id
      title
    }
  }
}
```

### 8. Cap Nhat Va Xoa Playlist

Can header `Authorization`.

```graphql
mutation {
  updatePlaylist(
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"
    name: "Daily Mix Updated"
    isPublic: true
  ) {
    id
    name
    description
    isPublic
  }
}
```

```graphql
mutation {
  deletePlaylist(id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1")
}
```

## Ghi Chu Ve GraphQL Va gRPC

Client chi goi GraphQL server qua mot endpoint duy nhat `/graphql`.

GraphQL server khong truy cap database truc tiep. Moi resolver goi cac service con bang gRPC:

- `register`, `login`, `me` goi `UserService`.
- `songs`, `song`, `Playlist.songs` goi `SongService`.
- `myPlaylists`, `playlist`, `publicPlaylists`, CRUD playlist va add/remove song goi `PlaylistService`.

JWT duoc tao o GraphQL gateway sau khi `UserService` xac thuc thanh cong. Cac chuc nang playlist ca nhan yeu cau header `Authorization: Bearer <token>`.
