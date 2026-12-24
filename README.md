# Library Book Management API

A Node.js and Express REST API backed by MongoDB through Mongoose. It uses
the `libraryDB` database and stores book documents in the `books` collection.

## Requirements

- Node.js and npm
- MongoDB running locally on `127.0.0.1:27017`

## Setup and start

```bash
npm install
npm start
```

The server connects to `mongodb://127.0.0.1:27017/libraryDB` before it starts
listening on port `3000`. To override these defaults, set `MONGODB_URI` or
`PORT` in the environment.

## Book fields

Every book requires:

| Field | Type |
| --- | --- |
| `title` | non-empty string |
| `author` | non-empty string |
| `genre` | non-empty string |
| `publishedYear` | integer |

## Endpoints

| Method | Path | Success response |
| --- | --- | --- |
| `POST` | `/books` | `201 Created` and the created book |
| `GET` | `/books` | `200 OK` and an array of books |
| `PUT` | `/books/:id` | `200 OK` and the updated book |
| `DELETE` | `/books/:id` | `200 OK` and a deletion message |

Invalid request data or malformed IDs return `400`; a valid ID with no matching
book returns `404`. Unexpected server errors return `500`.

## API testing (Postman or Thunder Client)

Set the request URL to `http://localhost:3000`. For POST and PUT, select JSON
and send `Content-Type: application/json`.

Add these three records using `POST /books` (each request should return `201`):

```json
{
  "title": "Wings of Fire",
  "author": "A.P.J. Abdul Kalam",
  "genre": "Autobiography",
  "publishedYear": 1999
}
```

```json
{
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "genre": "Fantasy",
  "publishedYear": 1937
}
```

```json
{
  "title": "Pride and Prejudice",
  "author": "Jane Austen",
  "genre": "Classic",
  "publishedYear": 1813
}
```

Then verify the collection with `GET /books` (`200`) and copy a returned
`_id` for the following checks:

- `PUT /books/<existing-id>` with
  `{"genre":"Biography","publishedYear":2000}` returns `200` and the updated
  document.
- `PUT /books/000000000000000000000000` returns `404`.
- `PUT /books/not-an-object-id` returns `400`.
- `DELETE /books/<another-existing-id>` returns `200` with a success message.
- `DELETE /books/000000000000000000000000` returns `404`.
- `DELETE /books/not-an-object-id` returns `400`.
- Try POST with a missing field or a non-integer `publishedYear` to verify a
  `400` response.
