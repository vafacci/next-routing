"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/app/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Navigation() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
      setIsLoading(false);
    }

    checkAuth();

    // Lyt til auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    router.push("/login");
  }

  if (isLoading) {
    return (
      <nav style={{ display: "flex", gap: "1rem" }}>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/courses">Courses</Link>
      </nav>
    );
  }

  return (
    <nav style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
      <Link href="/contact">Contact</Link>
      <Link href="/courses">Courses</Link>
      <Link href="/events/createevent">Create Event</Link>
      {isAuthenticated ? (
        <button onClick={handleLogout} style={{ marginLeft: "auto" }}>
          Log ud
        </button>
      ) : (
        <Link href="/login" style={{ marginLeft: "auto" }}>Log ind</Link>
      )}
    </nav>
  );
}

