# Præsentation: Supabase Integration og Authentication

## 1. Supabase Opsætning

### Hvad er Supabase?
Supabase er en Backend-as-a-Service (BaaS) platform der giver os:
- Database (PostgreSQL)
- Authentication
- Real-time subscriptions
- Storage

### Opsætning i vores projekt:

**1. Installeret Supabase client:**
```bash
npm install @supabase/supabase-js
```

**2. Oprettet Supabase klient** (`app/lib/supabaseClient.ts`):
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**3. Environment variabler** (`.env`):
- `NEXT_PUBLIC_SUPABASE_URL` - URL til vores Supabase projekt
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public API key (sikker at bruge i frontend)

**4. Database tabel oprettet i Supabase:**
- Tabel navn: `sessions`
- Kolonner:
  - `id` (auto-genereret)
  - `title` (text)
  - `start_at` (timestamp)
  - `ends_at` (timestamp)

---

## 2. Frontend Integration - Hvordan vi gemmer data

### Flow fra Frontend til Database:

**1. Brugeren udfylder formen** (`app/events/createevent/page.tsx`):
```typescript
const [title, setTitle] = useState<string>("");
const [startsAt, setStartsAt] = useState<Date | null>(date);
const [endsAt, setEndsAt] = useState<Date | null>(date2);
```

**2. Ved submit sender vi data til vores API route:**
```typescript
const res = await fetch("/api/sessions", {
  method: "POST",
  body: JSON.stringify({
    start_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    title: title
  }),
  headers: { 
    "Content-Type": "application/json",
    "Authorization": `Bearer ${session.access_token}`
  },
});
```

**3. API route modtager data** (`app/api/sessions/route.ts`):
```typescript
export async function POST(req: Request) {
  const body = await req.json();
  
  // Opret Supabase klient
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  // Indsæt data i databasen
  const { data, error } = await supabase
    .from("sessions")
    .insert({
      start_at: body.start_at,
      ends_at: body.ends_at,
      title: body.title
    });
}
```

**4. Data gemmes i Supabase database:**
- Supabase modtager INSERT query
- Data gemmes i PostgreSQL databasen
- Response sendes tilbage til frontend

### Data Flow Diagram:
```
Frontend Form → API Route → Supabase Client → PostgreSQL Database
     ↓              ↓              ↓                  ↓
  State vars    JSON body    SQL INSERT         Data gemt
```

---

## 3. Authentication - Kun loggede brugere kan lave events

### Hvorfor authentication?
- Sikrer at kun autoriserede brugere kan oprette events
- Beskytter vores database mod uautoriseret brug
- Giver os mulighed for at tracke hvem der har oprettet hvad

### Implementering i 3 lag:

#### **Lag 1: Frontend Check** (Før brugeren ser formen)

**I `app/events/createevent/page.tsx`:**

```typescript
useEffect(() => {
  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session) {
      setIsAuthenticated(true);  // ✅ Logget ind - vis form
    } else {
      setIsAuthenticated(false); // ❌ Ikke logget ind
      router.push("/login");      // Omdiriger til login
    }
  }
  checkAuth();
}, []);
```

**Hvis ikke logget ind:**
```typescript
if (!isAuthenticated) {
  return (
    <div>
      <Text>Du skal være logget ind for at oprette et event</Text>
    </div>
  );
}
```

#### **Lag 2: Token sendes med request**

**Før vi sender data til API:**
```typescript
// Hent access token fra Supabase session
const { data: { session } } = await supabase.auth.getSession();

if (!session) {
  alert("Du er ikke længere logget ind");
  router.push("/login");
  return;
}

// Send token med i Authorization header
fetch("/api/sessions", {
  headers: { 
    "Authorization": `Bearer ${session.access_token}`
  },
});
```

#### **Lag 3: Backend validerer token**

**I `app/api/sessions/route.ts`:**

```typescript
// 1. Tjek om Authorization header findes
const authHeader = req.headers.get("Authorization");
if (!authHeader || !authHeader.startsWith("Bearer ")) {
  return NextResponse.json({ 
    error: "Unauthorized" 
  }, { status: 401 });
}

// 2. Hent token
const token = authHeader.replace("Bearer ", "");

// 3. Valider token med Supabase
const { data: { user }, error } = await supabase.auth.getUser(token);

// 4. Hvis ikke gyldig bruger → afvis
if (error || !user) {
  return NextResponse.json({ 
    error: "Ugyldig eller udløbet session" 
  }, { status: 401 });
}

// 5. Hvis gyldig → fortsæt med at gemme data
```

### Security Flow:
```
1. Frontend: Tjek session → Vis form kun hvis logget ind
2. Frontend: Send token med request
3. Backend: Valider token → Afvis hvis ugyldig
4. Backend: Gem data kun hvis token er gyldig
```

### Login Process:

**I `app/login/page.tsx`:**
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password,
});

// Ved succes får vi en session med access_token
// Denne token bruges til alle fremtidige requests
```

---

## Opsummering

1. **Supabase opsætning:**
   - Installeret client library
   - Oprettet klient med URL og API key
   - Oprettet database tabel

2. **Frontend integration:**
   - Form sender data til API route
   - API route bruger Supabase client til at gemme i database
   - Data flow: Frontend → API → Supabase → PostgreSQL

3. **Authentication:**
   - 3-lags sikkerhed: Frontend check, Token i request, Backend validering
   - Kun brugere med gyldig login kan oprette events
   - Token valideres både i frontend og backend

