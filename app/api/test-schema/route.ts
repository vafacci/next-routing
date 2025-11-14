// Test endpoint til at se hvad Supabase kan se
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Prøv at hente alle kolonner
    const { data, error } = await supabase
      .from("sessions")
      .select("*")
      .limit(1);

    if (error) {
      return NextResponse.json({ 
        error: error.message,
        code: error.code,
        hint: "Prøv at tjekke kolonnenavne i Supabase - måske hedder de 'startsAt' i stedet for 'starts_at'"
      }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true,
      message: "Table exists and is accessible",
      sampleData: data
    });
  } catch (error) {
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

