# Cinitimes API Contract v1 (source of truth)

Base path: /api/v1
- JSON only, camelCase keys, ids are numbers, dates are ISO-8601 UTC.
- Auth header: Authorization: Bearer <jwt>. The role comes from the account in the database. The client never sends or chooses a role at login.
- Roles: ACTOR, RECRUITER, ADMIN. Admins are created by the owner, never through register.
- Enums: category = ACTOR | MODEL | CHILD_ARTIST | DUBBING_ARTIST
         projectType = TVC | WEB_SERIES | MOVIE | SHORT_FILM | MUSIC_VIDEO | PRINT_SHOOT
         requirementStatus = PENDING | OPEN | CLOSED | REJECTED
         applicationStatus = APPLIED | SHORTLISTED | REJECTED | HIRED
         plan code = FREE | BASIC | PREMIUM | PROFESSIONAL
- Paged lists use ?page=0&size=12 and return
  { "content": [], "page": 0, "size": 12, "totalElements": 0, "totalPages": 0 }
- Every error returns
  { "status": 400, "code": "VALIDATION_ERROR", "message": "text", "fields": { "email": "text" } }
  (fields is optional). Codes: VALIDATION_ERROR 400, UNAUTHORIZED 401, FORBIDDEN 403, NOT_FOUND 404, CONFLICT 409, SERVER_ERROR 500.
- Only additive changes are allowed in v1. Any breaking change goes to /api/v2.

## Objects
User:        { id, name, email, role, city, verified }
ActorCard:   { id, name, category, city, age, languages, verified, plan, photoUrl }
ActorDetail: ActorCard + { bio, media: [{ id, type: "PHOTO"|"REEL", url }] }
Movie:       { id, title, genre, language, posterUrl, trailerUrl }   (trailerUrl is null when there is none)
News:        { id, headline, category, publishedAt, body, imageUrl, videoUrl }   (body is "" and imageUrl, videoUrl are null when not given)
Project:     { id, title, stage, note }
Requirement: { id, title, projectType, city, ageRange, postedBy, status, applicantCount, createdAt }
Application: { id, requirementId, requirementTitle, actor: ActorCard, status, appliedAt }
Plan:        { code, name, pricePerMonth, features: [string] }

## Auth
POST /auth/register   public   { role: "ACTOR"|"RECRUITER", name, email, password, city, category?, languages? }  -> 201 { token, user }
POST /auth/login      public   { email, password }  -> { token, user }
GET  /auth/me         any user -> User

## Public (no login)
GET /home             -> { movies: Movie[4], news: News[3], requirements: Requirement[2], projects: Project[2], actors: ActorCard[3] }
GET /movies           -> Movie[]   (newest first)
GET /news             -> Page<News>
GET /projects         -> Project[]
GET /requirements     -> Page<Requirement>   (OPEN only; filters: projectType, city)
GET /actors           -> Page<ActorCard>     (filters: q, category, city)
GET /plans            -> Plan[]

## Logged in
GET /actors/{id}                 any user  -> ActorDetail
POST /uploads/images             any user  multipart/form-data, field "file" (JPG, PNG or WebP, max 5 MB) -> 201 { url }   (the url is then sent as photoUrl, posterUrl or imageUrl)

## Actor
GET  /actors/me                  ACTOR -> ActorDetail
PUT  /actors/me                  ACTOR { name, city, category, languages, age, bio, photoUrl? } -> ActorDetail   (photoUrl omitted or empty keeps the current photo)
POST /requirements/{id}/apply    ACTOR -> 201 Application   (409 CONFLICT if already applied)
GET  /applications/me            ACTOR -> Application[]

## Recruiter
POST   /requirements                      RECRUITER { title, projectType, city, ageRange, description? } -> 201 Requirement (status PENDING)
GET    /requirements/mine                 RECRUITER -> Requirement[]
GET    /requirements/{id}/applications    RECRUITER (owner only) -> Application[]
GET    /shortlist                         RECRUITER -> ActorCard[]
POST   /shortlist/{actorId}               RECRUITER -> 204
DELETE /shortlist/{actorId}               RECRUITER -> 204

## Admin
GET   /admin/stats                        ADMIN -> { users, liveRequirements, pendingRequirements, revenue }
GET   /admin/users                        ADMIN -> Page<{ id, name, email, role, plan, verified }>
PATCH /admin/users/{id}/verification      ADMIN { verified: true|false } -> 204
GET   /admin/requirements                 ADMIN -> Page<Requirement>   (all statuses)
PATCH /admin/requirements/{id}/status     ADMIN { status: "OPEN"|"REJECTED"|"CLOSED" } -> 204
POST  /admin/news                         ADMIN { headline, category, body?, imageUrl?, videoUrl? } -> 201 News   (videoUrl is a full https link, shown as an embed when it is YouTube; body max 5000 characters)
POST   /admin/movies                      ADMIN { title, genre, language, posterUrl, trailerUrl? } -> 201 Movie
PUT    /admin/movies/{id}                 ADMIN same body -> Movie
DELETE /admin/movies/{id}                 ADMIN -> 204
PUT   /admin/plans/{code}                 ADMIN { name, pricePerMonth, features } -> Plan

## Payments (Razorpay, built later)
POST /payments/orders   ACTOR { planCode } -> { orderId, amount, currency, keyId }
POST /payments/verify   ACTOR { orderId, paymentId, signature } -> 204