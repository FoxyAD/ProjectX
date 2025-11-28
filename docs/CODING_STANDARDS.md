# 💻 ADULT TUBE - CODING STANDARDS

## 📁 FILE STRUCTURE

### Frontend
```
/frontend/src/
├── app/                    # Next.js 15 app directory
│   ├── (pages)/           # Page routes
│   ├── api/               # API routes (if needed)
│   └── layout.tsx         # Root layout
├── components/
│   ├── ui/                # Reusable UI components (Button, Card, etc.)
│   ├── features/          # Feature-specific components
│   ├── modals/            # Modal components
│   └── [ComponentName].tsx
├── lib/
│   ├── api.ts             # Axios instance
│   ├── store.ts           # Zustand stores
│   ├── utils.ts           # Utility functions
│   └── constants.ts       # App constants
├── hooks/                 # Custom React hooks
└── types/                 # TypeScript types
```

### Backend
```
/backend/src/
├── modules/               # Feature modules (CQRS)
│   ├── [module]/
│   │   ├── application/   # Commands, Queries, Handlers
│   │   ├── domain/        # Entities, Value Objects
│   │   ├── infrastructure/# Repositories, External services
│   │   └── presentation/  # Controllers, DTOs
├── shared/                # Shared across modules
│   ├── guards/
│   ├── interceptors/
│   └── decorators/
└── main.ts
```

---

## 🏗️ COMPONENT ARCHITECTURE

### Component Naming
```typescript
// ✅ GOOD
export function VideoCard({ ... })
export function UserProfileHeader({ ... })
export function CommentsList({ ... })

// ❌ BAD
export function card({ ... })           // Not capitalized
export function video_card({ ... })     // Snake case
export const VideoCard = ({ ... }) =>   // Arrow function (avoid)
```

### Component Structure
```typescript
'use client';  // If using client features

// 1. Imports (grouped)
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import type { Video } from '@/types';

// 2. Types/Interfaces
interface VideoCardProps {
  id: string;
  title: string;
  thumbnailUrl: string;
  duration: number;
  viewsCount: number;
  createdAt: string;
  onClick?: () => void;
}

// 3. Component
export function VideoCard({ 
  id, 
  title, 
  thumbnailUrl, 
  duration, 
  viewsCount, 
  createdAt,
  onClick 
}: VideoCardProps) {
  // 3a. Hooks (order: state, router, queries, mutations, effects)
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();
  
  // 3b. Handlers
  const handleClick = () => {
    onClick?.();
    router.push(`/watch/${id}`);
  };
  
  // 3c. Render helpers (if complex)
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 3d. JSX
  return (
    <div 
      className="..." 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* ... */}
    </div>
  );
}
```

---

## 🎯 NAMING CONVENTIONS

### Variables
```typescript
// ✅ GOOD
const videoList = [...];
const isAuthenticated = true;
const userProfile = {...};
const fetchVideos = async () => {};

// ❌ BAD
const VideoList = [...];        // Should be camelCase
const auth = true;              // Not descriptive
const data = {...};             // Too generic
const GetVideos = async () => {}; // Should be camelCase
```

### Functions
```typescript
// ✅ GOOD - Verbs
const handleClick = () => {};
const fetchUserData = async () => {};
const validateEmail = (email: string) => {};
const formatDate = (date: Date) => {};

// ❌ BAD
const click = () => {};         // Missing "handle"
const user = async () => {};    // Not descriptive
const email = (email) => {};    // Confusing
```

### Constants
```typescript
// ✅ GOOD
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024 * 1024; // 5GB
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const ADULT_CATEGORIES = [...];

// ❌ BAD
const max_size = 5000000;       // Snake case
const apiUrl = "...";           // Not uppercase
const categories = [...];       // Not clear it's constant
```

### Types/Interfaces
```typescript
// ✅ GOOD
interface User {
  id: string;
  email: string;
  role: UserRole;
}

type VideoStatus = 'pending' | 'ready' | 'failed';

enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

// ❌ BAD
interface user {...}            // Not capitalized
type videostatus = ...;         // Not PascalCase
```

---

## 🔄 STATE MANAGEMENT

### Zustand Store Pattern
```typescript
// /lib/stores/authStore.ts
import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User) => void;
  logout: () => void;
  openLogin: () => void;
  openRegister: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  
  setUser: (user) => set({ user, isAuthenticated: true }),
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  },
  openLogin: () => set({ showLoginModal: true }),
  openRegister: () => set({ showRegisterModal: true }),
}));
```

---

## 🔌 API CALLS

### TanStack Query Pattern
```typescript
// ✅ GOOD
const { data: videos, isLoading, error } = useQuery({
  queryKey: ['videos', category, page],
  queryFn: async () => {
    const { data } = await api.get('/videos', {
      params: { category, page, limit: 20 }
    });
    return data;
  },
  staleTime: 5 * 60 * 1000, // 5 minutes
});

// Mutations
const addToFavorites = useMutation({
  mutationFn: async (videoId: string) => {
    return await api.post(`/users/me/favorites/${videoId}`);
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
  },
  onError: (error) => {
    console.error('Failed to add favorite:', error);
  },
});
```

---

## 🎨 STYLING

### Tailwind Classes Order
```typescript
// Order: Layout → Box Model → Typography → Visual → Misc
<div className="
  flex items-center justify-between     // Layout
  w-full h-12 p-4 gap-2                // Box model
  text-sm font-medium                   // Typography
  bg-primary rounded-lg border         // Visual
  hover:bg-primary-dark transition     // Interactive
  cursor-pointer                        // Misc
">
```

### Conditional Classes
```typescript
// ✅ GOOD
const buttonClass = `
  px-4 py-2 rounded-lg font-medium transition
  ${variant === 'primary' 
    ? 'bg-blue-500 text-white hover:bg-blue-600' 
    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
  }
  ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
`;

// Better: Use clsx
import clsx from 'clsx';

const buttonClass = clsx(
  'px-4 py-2 rounded-lg font-medium transition',
  variant === 'primary' && 'bg-blue-500 text-white hover:bg-blue-600',
  variant === 'secondary' && 'bg-gray-200 text-gray-800 hover:bg-gray-300',
  disabled && 'opacity-50 cursor-not-allowed'
);
```

---

## 🚨 ERROR HANDLING

```typescript
// ✅ GOOD - Show user-friendly errors
try {
  const response = await api.post('/videos/upload', formData);
  toast.success('Video uploaded successfully!');
  router.push(`/watch/${response.data.id}`);
} catch (error: any) {
  const message = error.response?.data?.message || 'Upload failed';
  toast.error(message);
  console.error('Upload error:', error);
}

// ❌ BAD - Silent failures
try {
  await api.post('/videos/upload', formData);
} catch (error) {
  // Nothing shown to user
}
```

---

## 📝 COMMENTS

```typescript
// ✅ GOOD - Explain WHY, not WHAT
// Using raw SQL because TypeORM doesn't support ON CONFLICT
await this.repository.query(`
  INSERT INTO favorites (id, user_id, video_id)
  VALUES ($1, $2, $3)
  ON CONFLICT (user_id, video_id) DO NOTHING
`, [id, userId, videoId]);

// ❌ BAD - Obvious comments
// Set the title
const title = video.title;

// Loop through videos
videos.forEach(video => {
  // ...
});
```

---

## 🧪 TESTING (CRITICAL - REQUIRED FOR PRODUCTION)

```typescript
// Component tests
describe('VideoCard', () => {
  it('should display video information', () => {
    // Test implementation
  });
  
  it('should navigate to video page on click', () => {
    // Test implementation
  });
});

// API tests
describe('GET /videos', () => {
  it('should return paginated videos', async () => {
    // Test implementation
  });
});
```

---

## ✅ CHECKLIST FOR EVERY COMPONENT

- [ ] TypeScript types defined
- [ ] Props interface documented
- [ ] Loading state handled
- [ ] Error state handled
- [ ] Empty state handled (if applicable)
- [ ] Mobile responsive
- [ ] Accessible (keyboard navigation, ARIA)
- [ ] Performance optimized (memoization if needed)
- [ ] Follows naming conventions
- [ ] No console.logs in production
