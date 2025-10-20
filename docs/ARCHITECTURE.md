# Atlas of Humanity - Architecture Documentation

## Overview

Atlas of Humanity is built as a modern full-stack application using a **monorepo** structure with clear separation of concerns.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     User's Browser                      │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │       React Frontend (Vite + TypeScript)          │ │
│  │                                                   │ │
│  │  - React Router (Navigation)                     │ │
│  │  - Three.js + React Three Fiber (3D Globe)       │ │
│  │  - Zustand (State Management)                    │ │
│  │  - React Query (Data Fetching)                   │ │
│  │  - TailwindCSS (Styling)                         │ │
│  └───────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/HTTPS
                       │ REST API + WebSocket
                       ▼
┌─────────────────────────────────────────────────────────┐
│                  Backend API Server                     │
│                (Node.js + Express)                      │
│                                                         │
│  ┌────────────────────────────────────────────────┐    │
│  │  Routing Layer                                 │    │
│  │  - Authentication Routes                       │    │
│  │  - Story Routes                                │    │
│  │  - User Routes                                 │    │
│  │  - Collection Routes                           │    │
│  └────────────────────────────────────────────────┘    │
│                        │                                │
│  ┌────────────────────────────────────────────────┐    │
│  │  Middleware Layer                              │    │
│  │  - JWT Authentication                          │    │
│  │  - Rate Limiting                               │    │
│  │  - Request Validation                          │    │
│  │  - Error Handling                              │    │
│  └────────────────────────────────────────────────┘    │
│                        │                                │
│  ┌────────────────────────────────────────────────┐    │
│  │  Service Layer (Business Logic)                │    │
│  │  - Auth Service                                │    │
│  │  - Story Service                               │    │
│  │  - Moderation Service                          │    │
│  │  - Translation Service                         │    │
│  └────────────────────────────────────────────────┘    │
└──────────────┬──────────────────────┬──────────────────┘
               │                      │
               ▼                      ▼
┌──────────────────────┐   ┌──────────────────────┐
│  PostgreSQL + PostGIS│   │   Redis Cache        │
│                      │   │                      │
│  - Users & Profiles  │   │  - Session Store     │
│  - Stories & Media   │   │  - Rate Limiting     │
│  - Reactions         │   │  - Temp Data         │
│  - Comments          │   └──────────────────────┘
│  - Collections       │
│  - Geospatial Queries│
└──────────────────────┘

         │
         ▼
┌──────────────────────┐
│   External Services  │
│                      │
│  - AWS S3 (Media)    │
│  - Elasticsearch     │
│  - Translation API   │
│  - OpenAI (Moderation│
└──────────────────────┘
```

## Technology Stack

### Frontend
- **React 18** - Modern UI library with concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Three.js + React Three Fiber** - 3D globe rendering
- **TailwindCSS** - Utility-first CSS framework
- **Zustand** - Lightweight state management
- **React Query** - Server state management and caching
- **Framer Motion** - Animation library
- **React Hook Form + Zod** - Form handling and validation

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Type-safe backend code
- **Prisma** - Modern ORM for database access
- **JWT** - Stateless authentication
- **Winston** - Logging
- **Multer** - File upload handling
- **Express Validator** - Request validation

### Database
- **PostgreSQL 14+** - Primary database
- **PostGIS** - Geospatial extension for location queries
- **Redis** - Caching and session storage

### Infrastructure
- **Docker** - Containerization
- **GitHub Actions** - CI/CD
- **AWS S3** - Media file storage
- **CloudFront** - CDN for media delivery
- **Elasticsearch** - Full-text search (Phase 2)

## Package Structure

```
atlas/
├── packages/
│   ├── frontend/              # React web application
│   │   ├── src/
│   │   │   ├── components/    # Reusable UI components
│   │   │   ├── pages/         # Page components
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   ├── stores/        # Zustand stores
│   │   │   ├── api/           # API client functions
│   │   │   ├── utils/         # Utility functions
│   │   │   └── types/         # Frontend-specific types
│   │   ├── public/            # Static assets
│   │   └── package.json
│   │
│   ├── backend/               # Node.js API server
│   │   ├── src/
│   │   │   ├── routes/        # Express routes
│   │   │   ├── controllers/   # Route handlers
│   │   │   ├── services/      # Business logic
│   │   │   ├── middleware/    # Express middleware
│   │   │   ├── utils/         # Utility functions
│   │   │   └── database/      # DB utilities & seeds
│   │   ├── prisma/
│   │   │   └── schema.prisma  # Database schema
│   │   └── package.json
│   │
│   ├── shared/                # Shared code between FE & BE
│   │   └── src/
│   │       ├── types/         # Shared TypeScript types
│   │       ├── constants/     # Shared constants
│   │       └── utils/         # Shared utilities
│   │
│   └── database/              # Database scripts & migrations
│
├── docs/                      # Documentation
├── infrastructure/            # Deployment configs
└── package.json               # Root package.json (monorepo)
```

## Data Flow

### 1. User Authentication Flow

```
[User] → [Frontend Login Form]
   ↓
[POST /api/v1/auth/login]
   ↓
[Backend: Validate Credentials]
   ↓
[Database: Query User]
   ↓
[Generate JWT Access + Refresh Tokens]
   ↓
[Store Refresh Token in Redis]
   ↓
[Return Tokens to Frontend]
   ↓
[Frontend: Store in Memory/HttpOnly Cookie]
   ↓
[Subsequent Requests Include JWT in Header]
```

### 2. Story Creation Flow

```
[User] → [Create Story Form]
   ↓
[Fill: Title, Body, Location, Tags]
   ↓
[Upload Media Files]
   ↓
[POST /api/v1/stories + multipart/form-data]
   ↓
[Backend: Authenticate User (JWT)]
   ↓
[Backend: Validate Input]
   ↓
[Upload Media to S3]
   ↓
[AI Moderation: Pre-screen Content]
   ↓
[Database: Insert Story Record]
   ↓
[Database: Insert Media Records]
   ↓
[Return Story Object]
   ↓
[Frontend: Update UI + Redirect]
```

### 3. Story Discovery Flow

```
[User] → [Explore Page]
   ↓
[GET /api/v1/stories?lat=&lng=&radius=&tags=]
   ↓
[Backend: Build Geospatial Query]
   ↓
[Database: PostGIS Query (ST_DWithin)]
   ↓
[Cache Results in Redis (5 min)]
   ↓
[Return Paginated Stories]
   ↓
[Frontend: Render Pins on 3D Globe]
   ↓
[User Clicks Pin]
   ↓
[GET /api/v1/stories/:id]
   ↓
[Fetch Full Story + Comments + Reactions]
   ↓
[Display Story Modal]
```

## Database Schema Highlights

### Key Tables

1. **users** - User accounts and authentication
2. **profiles** - User profile information and settings
3. **stories** - Core story content with geospatial data
4. **media_files** - Uploaded images, videos, audio
5. **reactions** - User reactions to stories
6. **comments** - Threaded discussions
7. **collections** - Curated story collections
8. **reports** - Content moderation reports

### Geospatial Queries

PostGIS enables powerful location-based queries:

```sql
-- Find all stories within 50km of a point
SELECT * FROM stories
WHERE ST_DWithin(
  ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography,
  ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
  50000  -- 50km in meters
);

-- Find stories in a bounding box
SELECT * FROM stories
WHERE latitude BETWEEN $minLat AND $maxLat
  AND longitude BETWEEN $minLng AND $maxLng;
```

## Security Architecture

### Authentication
- **JWT** for stateless authentication
- **Refresh tokens** stored in Redis with expiration
- **Access tokens** short-lived (15 min), refresh tokens long-lived (90 days)
- **HttpOnly cookies** for sensitive tokens (frontend)

### Authorization
- Role-based access control (User, Moderator, Admin)
- Resource ownership checks
- Rate limiting per user/IP

### Data Protection
- **Passwords**: bcrypt hashing (12 rounds)
- **Sensitive data**: Encrypted at rest in database
- **HTTPS only**: All connections encrypted in transit
- **CORS**: Whitelist trusted origins
- **Helmet.js**: Security headers
- **Input validation**: Zod schemas + Express Validator

### Content Moderation
- **AI pre-screening**: OpenAI Moderation API
- **Human review**: Flagged content queue
- **Community reporting**: Multi-tier moderation system

## Performance Optimizations

### Frontend
- **Code splitting**: Route-based lazy loading
- **Image optimization**: Lazy loading, WebP format
- **Caching**: React Query for server state
- **Debouncing**: Search inputs and API calls
- **WebGL optimization**: LOD for 3D globe, pin clustering

### Backend
- **Database indexing**: All query fields indexed
- **Connection pooling**: Prisma connection pool
- **Redis caching**:
  - API responses (5 min)
  - User sessions
  - Rate limit counters
- **CDN**: Static assets and media via CloudFront
- **Pagination**: Limit results to 20-100 per page
- **Query optimization**: Eager loading, select only needed fields

### Database
- **PostGIS spatial indexes**: Fast geospatial queries
- **Materialized views**: Pre-computed aggregations
- **Partitioning**: Large tables partitioned by date
- **VACUUM**: Regular maintenance

## Scalability Considerations

### Horizontal Scaling
- Stateless backend (can run multiple instances)
- Load balancer (nginx/AWS ALB)
- Redis cluster for distributed caching
- PostgreSQL read replicas

### Vertical Scaling
- Optimize queries before scaling hardware
- Monitor with New Relic/DataDog
- Auto-scaling based on CPU/memory

### Data Growth
- Archive old stories (>5 years) to cold storage
- Media files in S3 with lifecycle policies
- Elasticsearch for full-text search at scale

## Monitoring & Observability

- **Logging**: Winston (structured JSON logs)
- **Error tracking**: Sentry
- **APM**: New Relic or DataDog
- **Metrics**: Prometheus + Grafana
- **Uptime monitoring**: Pingdom

## Deployment Architecture (Production)

```
[Cloudflare CDN]
      ↓
[AWS Application Load Balancer]
      ↓
┌──────────────────────────┐
│  Frontend (Vercel/S3)    │
└──────────────────────────┘
      ↓
[API Gateway]
      ↓
┌──────────────────────────┐
│  Backend (ECS/Fargate)   │
│  - Multiple instances    │
│  - Auto-scaling          │
└──────────────────────────┘
      ↓
┌──────────────────────────┐
│  PostgreSQL (RDS)        │
│  - Multi-AZ              │
│  - Read replicas         │
└──────────────────────────┘

┌──────────────────────────┐
│  Redis (ElastiCache)     │
│  - Cluster mode          │
└──────────────────────────┘

┌──────────────────────────┐
│  S3 + CloudFront         │
│  - Media storage         │
│  - Global CDN            │
└──────────────────────────┘
```

## Future Architecture Enhancements

### Phase 2
- WebSocket server for real-time reactions
- Elasticsearch for advanced search
- Message queue (RabbitMQ/SQS) for async tasks

### Phase 3
- Microservices architecture
- GraphQL API alongside REST
- Mobile apps (React Native)
- AI recommendation engine

---

For more details, see:
- [Database Schema](./DATABASE.md)
- [API Documentation](./API.md)
- [Getting Started](./GETTING_STARTED.md)
