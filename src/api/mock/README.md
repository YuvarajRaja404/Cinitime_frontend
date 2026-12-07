# Cinitimes mock API

Used when `VITE_USE_MOCK=true`. It answers every request in memory, using the shapes in `docs/API_CONTRACT.md`.
Data is saved in this browser's localStorage (key `cinitimes_mock_db`), so it survives a reload. To reset to the seed data, run `localStorage.removeItem("cinitimes_mock_db")` in the browser console and reload. To use the real backend, set `VITE_USE_MOCK=false` in `.env` and restart `npm run dev`.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Actor | actor@cinitimes.com | actor123 |
| Recruiter | recruiter@cinitimes.com | recruiter123 |
| Admin | admin@cinitimes.com | admin123 |

Other seeded actors use `<first.last>@example.com` with password `actor123`. A second recruiter is `hello@framefactory.in` / `recruiter123`.

## Choices where the contract is silent

These are assumptions. Please confirm each with the backend team.

- `languages` is an array of strings (`["Tamil","English"]`). Same on register and `PUT /actors/me`.
- `age` is a whole number, `null` until the actor sets it. `ageRange` is text such as `"25-35"`.
- `postedBy` is the recruiter's display name (text, not an id).
- `pricePerMonth` and `revenue` are numbers in rupees. The mock has no currency field.
- `photoUrl` and `Movie.posterUrl` are URL strings (the mock uses inline SVG data URLs).
- `Project.stage`, `News.category`, `Movie.genre` and `Movie.language` are free text.
- `GET /actors` `q` matches name, city or language. `city` filters match part of the name, ignoring case.
- A client-side network failure is reported as `{ status: 0, code: "SERVER_ERROR", message }`.
- Applying to a requirement that is not OPEN returns 404 NOT_FOUND.
- Payment endpoints are not mocked (built later).
- Image uploads (`POST /uploads/images`): the mock stores the picture as a data URL in localStorage and returns it as `url`. The browser shrinks every picture first (longest side 1000 px, JPEG). The real backend should store the file and return a normal https URL.
- `News.body` is plain text, with a blank line between paragraphs. `videoUrl` is any https link; YouTube links play inline.
- `PUT /actors/me` accepts `photoUrl`. Sending it empty keeps the current photo.
- New seed data (news stories, banners, movie `trailerUrl`) only appears after a reset: `localStorage.removeItem("cinitimes_mock_db")`, then reload.
