"use client";
import { TextInput } from '@mantine/core';
import "@mantine/dates/styles.css";
import classes from './ContainedInput.module.css';
import { Button, Text } from "@mantine/core";

import { DateTimePicker } from "@mantine/dates";

import { useState, useEffect } from "react";
import { supabase } from "@/app/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function CreateEventForm() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const date = new Date();
  const hours = date.getHours();
  const date2 = new Date();
  date2.setHours(hours + 1);

  const [startsAt, setStartsAt]= useState<Date | null>(date);
  const [endsAt, setEndsAt] = useState<Date | null>(date2);
  const [title, setTitle] = useState<string>("");

  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          // Redirect til login efter 2 sekunder
          setTimeout(() => {
            router.push("/login");
          }, 2000);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();

    // Lyt til auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!startsAt || !endsAt) return;

    // Hent access token fra Supabase session
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      alert("Du er ikke længere logget ind. Log venligst ind igen.");
      router.push("/login");
      return;
    }

    const res = await fetch("/api/sessions", {
      method: "POST",
      body: JSON.stringify({
        // venstre side af : = supabase tabellens kolonne.
        // højre side af : = state variablen
        start_at: startsAt.toISOString(), // Kolonne hedder 'start_at' (uden 's') i Supabase
        ends_at: endsAt.toISOString(),
        title: title
      }),
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`
      },
    });

    const result = await res.json();
    
    if (!res.ok) {
      alert(result.error || "Fejl ved oprettelse af event");
      return;
    }

    console.log(result);
    // Reset form efter succes
    setTitle("");
    alert("Event oprettet succesfuldt!");
  }

  if (isLoading) {
    return (
      <div>
        <Text size="xl" fw={700} mb="md">
          Tjekker authentication...
        </Text>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div>
        <Text size="xl" fw={700} mb="md" c="red">
          Du skal være logget ind for at oprette et event
        </Text>
        <Text mb="md">
          Du bliver omdirigeret til login siden...
        </Text>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Text size="xl" fw={700} mb="md">
        Create your event here....
      </Text>

      <TextInput label="Session Title" placeholder="NextJs 2" classNames={classes} style={{ width: "180px" }}
        onChange={(e) => setTitle(e.target.value)} value={title}/>

      <DateTimePicker
        style={{ width: "180px" }}
        label="Event date"
        value={startsAt ? startsAt.toISOString() : null} // or your preferred format
        onChange={(value) => {
          setStartsAt(value ? new Date(value) : null);
        }}
      />
      <DateTimePicker
        style={{ width: "180px" }}
        label="Event date"
        value={endsAt ? endsAt.toISOString() : null} // or your preferred format
        onChange={(value) => {
          setEndsAt(value ? new Date(value) : null);
        }}
      />

      <Button className="mt-4" type="submit" variant="filled">
        Click me
      </Button>
    </form>
  );
}
