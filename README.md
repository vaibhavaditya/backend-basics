# VideoHub – Video Streaming Platform

VideoHub is a full-stack video streaming platform inspired by YouTube. It allows users to upload, watch, manage, like, and interact with videos while providing features such as comments, subscriptions, watch history, and user authentication.

The application is built using the MERN stack and enhanced with Redis caching and Docker-based containerization.

## Features

### Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Access token and refresh token management.
- Secure password hashing using bcrypt.
- Protected routes and authorization.

### Video Management
- Upload videos and thumbnails.
- Cloudinary integration for media storage.
- Retrieve videos with pagination and sorting.
- Search and filter videos.
- Update and delete uploaded videos.
- Toggle video publishing status.
- Track video views.

### User Interactions
- Like and unlike videos.
- Add, update, and delete comments.
- View video comments.
- Subscribe and unsubscribe from channels.
- View channel subscribers and subscribed channels.
- Maintain watch history.

### Redis Caching
- Redis caching for frequently accessed API responses.
- Cache-aside caching strategy.
- TTL-based cache expiration.
- Reduced repeated MongoDB queries.
- Cache hit and cache miss logging.

### Containerization
- Dockerized backend and frontend.
- MongoDB and Redis running as separate containers.
- Docker Compose for managing multiple services.
- Persistent Docker volumes for database storage.
- Production-oriented multi-stage frontend Docker build.

### CI/CD Automation
- GitHub Actions workflow.
- Automated frontend linting.
- Automated production builds.
- Docker image creation.
- Publishing backend and frontend images to GitHub Container Registry (GHCR).

---

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| State Management | Redux Toolkit |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Caching | Redis |
| Authentication | JWT, bcrypt |
| Media Storage | Cloudinary, Multer |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Image Registry | GitHub Container Registry |

---

## System Architecture

```text
                   Client
                     |
                     v
              React Frontend
                     |
                     v
               Express API
                     |
          +----------+----------+
          |                     |
          v                     v
       Redis                 MongoDB
       Cache                 Database
          |                     |
          +----------+----------+
                     |
                     v
                 Cloudinary
                Media Storage
```

### Backend
The Express.js backend handles authentication, video operations, comments, likes, subscriptions, and watch history.

MongoDB stores application data, while Redis is used to cache frequently requested API responses.

Cloudinary handles video and image storage.

### Frontend
The React frontend provides the user interface and communicates with the backend through HTTP APIs.

Redux Toolkit manages application state, while Vite handles frontend development and production builds.

---

## Redis Caching Strategy

VideoHub uses Redis with a cache-aside strategy.

The general flow is:

1. Client sends an API request.
2. Backend checks Redis for the requested data.
3. If the data exists, Redis returns the cached response (Cache HIT).
4. If the data does not exist, the backend fetches it from MongoDB (Cache MISS).
5. The fetched response is stored in Redis with a configured TTL.
6. Subsequent requests can retrieve the response from Redis until the cache expires.

```text
        API Request
             |
             v
        Check Redis
             |
       +-----+-----+
       |           |
       v           v
    Cache HIT   Cache MISS
       |           |
       v           v
   Return Data  Query MongoDB
                   |
                   v
               Store in Redis
                   |
                   v
               Return Data
```

Cache expiration is managed using Redis TTL values. This allows cached data to refresh automatically after its expiration period.

---

## Docker Setup

VideoHub uses Docker Compose to run the application and its infrastructure services.

### Services

| Service | Container | Port |
|---|---|---|
| Backend | blog_backend | 5000 |
| Frontend | blog_front