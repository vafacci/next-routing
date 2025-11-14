"use client";

// LoginForm.tsx
import { useState } from "react";
import { supabase } from "@/app/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(`Login failed: ${error.message}`);
      return;
    }

    // data.session contains the JWT access token
    const accessToken = data.session?.access_token;
    console.log("Access token (JWT) from Supabase:", accessToken);

    setMessage("Logged in!");
    // Omdiriger til home efter 1 sekund
    setTimeout(() => {
      router.push("/");
    }, 1000);
  }

  return (
    <form onSubmit={handleLogin}>
      <div>
        <label style={{marginLeft: "10px", marginTop: "10px"}}>
          Email
          <input style={{marginLeft: "42px", marginTop: "10px", backgroundColor: "lightgrey" }}    
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
      </div>

      <div>
        <label style={{marginLeft: "10px", marginTop: "10px"}}>
          Password
          <input style={{marginLeft: "10px", marginTop: "10px",  backgroundColor: "lightgrey"}}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
      </div>

      <button type="submit" style={{ marginLeft: "10px", backgroundColor: "blue", color: "white", padding: "10px 10px", borderRadius: "5px", marginTop: "30px", cursor: "pointer" }}>Log in</button>
      {message && <p>{message}</p>}
    </form>
  );
}