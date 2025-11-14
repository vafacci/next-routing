// app/api/sessions/route.ts

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Tjek Authorization header (JWT token)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ 
        error: "Unauthorized - Du skal være logget ind for at oprette et event" 
      }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");

    // Opret Supabase klient med JWT token
    // Supabase validerer automatisk token når vi bruger den
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` }
        }
      }
    );

    // Indsæt data - Supabase validerer automatisk JWT token
    // Hvis token er ugyldig, returnerer insert en fejl
    const { data, error } = await supabase
      .from("sessions")
      .insert({
        start_at: body.start_at || body.starts_at,
        ends_at: body.ends_at,
        title: body.title
      })
      .select()
      .single();

    if (error) {
      // Hvis fejl er pga. authentication, returner 401
      if (error.code === "PGRST301" || error.message.includes("JWT")) {
        return NextResponse.json({ 
          error: "Unauthorized - Ugyldig eller udløbet session" 
        }, { status: 401 });
      }
      
      return NextResponse.json({ 
        error: error.message 
      }, { status: 400 });
    }

    return NextResponse.json({ event: data });
  } catch (error) {
    return NextResponse.json({ 
      error: "Internal server error",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
