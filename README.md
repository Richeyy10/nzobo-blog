Blog REST API

A clean and well-structured REST API for a blogging platform built with Node.js, Express, MongoDB, and TypeScript. Features JWT-based authentication, post management with soft deletes, and proper authorization.

## Features

- **User Authentication**: JWT-based registration and login
- **Post Management**: Create, read, update, and soft delete posts
- **Authorization**: Role-based access control (authors can only modify their own posts)
- **Filtering & Pagination**: Search posts by title/content, filter by tag/author/status, and paginate results
- **Validation**: Input validation for all endpoints
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **TypeScript**: Fully typed codebase for better development experience

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Language**: TypeScript
- **Slug Generation**: slug

## Project Structure

```
src/
├── controllers/      # Request handlers
├── middleware/       # Authentication and error handling
├── models/          # Mongoose schemas
├── routes/          # API routes
├── utils/           # Utility functions
└── index.ts         # Application entry point
```

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas URI)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nzobo
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/blog-api
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=3000
NODE_ENV=development
```

### Running the Application

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode** (build and run):
```bash
npm run build
npm start
```

The API will be available at `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login User
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Post Endpoints

#### Create Post (Authenticated)
```bash
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post. It contains valuable information...",
  "tags": ["technology", "javascript"],
  "status": "draft"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Post created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "My First Blog Post",
    "slug": "my-first-blog-post",
    "content": "This is the content of my blog post...",
    "author": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "status": "draft",
    "tags": ["technology", "javascript"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "deletedAt": null
  }
}
```

#### Get All Posts (Public)
```bash
GET /api/posts
GET /api/posts?page=1&limit=10
GET /api/posts?search=javascript
GET /api/posts?tag=technology
GET /api/posts?author=507f1f77bcf86cd799439011
GET /api/posts?status=published
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "My First Blog Post",
      "slug": "my-first-blog-post",
      "content": "This is the content of my blog post...",
      "author": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "status": "published",
      "tags": ["technology", "javascript"],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

#### Get Post by Slug
```bash
GET /api/posts/my-first-blog-post
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "My First Blog Post",
    "slug": "my-first-blog-post",
    "content": "This is the content of my blog post...",
    "author": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "status": "published",
    "tags": ["technology", "javascript"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Update Post (Author Only)
```bash
PUT /api/posts/507f1f77bcf86cd799439012
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Blog Post Title",
  "content": "Updated content...",
  "status": "published"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Updated Blog Post Title",
    "slug": "updated-blog-post-title",
    "content": "Updated content...",
    "author": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "status": "published",
    "tags": ["technology", "javascript"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:30.000Z"
  }
}
```

#### Delete Post (Author Only - Soft Delete)
```bash
DELETE /api/posts/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

## Authorization Rules

- **Public Users**: Can only view published posts
- **Authenticated Users**: 
  - Can create posts (status: draft by default)
  - Can see their own draft posts and all published posts
  - Can filter posts by status, tag, and author
- **Authors**: Can only update/delete their own posts

## Error Handling

The API returns appropriate HTTP status codes:

- `200 OK`: Successful GET/PUT request
- `201 Created`: Successful POST request
- `400 Bad Request`: Invalid input or validation error
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User doesn't have permission
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate entry (e.g., email already registered)
- `500 Internal Server Error`: Server error

Error response format:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/blog-api` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |

## Testing with curl

Here are some example curl commands to test the API:

```bash
# Register a new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "passwordConfirm": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Create a post (replace TOKEN with actual token)
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title": "My First Post",
    "content": "This is my first blog post content",
    "tags": ["blog", "first"],
    "status": "draft"
  }'

# Get all published posts
curl http://localhost:3000/api/posts

# Get posts with pagination
curl "http://localhost:3000/api/posts?page=1&limit=5"

# Search posts
curl "http://localhost:3000/api/posts?search=typescript"

# Get post by slug
curl http://localhost:3000/api/posts/my-first-post

# Update post (replace POSTID and TOKEN)
curl -X PUT http://localhost:3000/api/posts/POSTID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title": "Updated Title",
    "status": "published"
  }'

# Delete post (replace POSTID and TOKEN)
curl -X DELETE http://localhost:3000/api/posts/POSTID \
  -H "Authorization: Bearer TOKEN"
```

## Notes

- Passwords are hashed using bcryptjs before storage
- JWT tokens expire after 7 days
- Post slugs are automatically generated from titles
- Soft deletes are used (posts marked with `deletedAt` instead of being removed)
- All timestamps are in UTC

## License

ISC
