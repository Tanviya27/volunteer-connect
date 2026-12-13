
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Volunteer Connect" },
      {
        name: "description",
        content: "Join Volunteer Connect or explore as a guest.",
      },
      { property: "og:title", content: "Join Volunteer Connect" },
      {
        property: "og:description",
        content: "Small Actions. Big Change.",
      },
    ],
  }),
  component: Auth,
});

const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

const API_URL = "https://volunteer-connect-api-ek72.onrender.com/api";

type AuthResponse = {
  message?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
};

function Auth() {
  const { actions } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const updateField = (key: "name" | "email" | "password", value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const field = (
    key: "name" | "email" | "password",
    label: string
  ) => (
    <div className="space-y-1">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={
          key === "password"
            ? "password"
            : key === "email"
              ? "email"
              : "text"
        }
        autoComplete={
          key === "password"
            ? "current-password"
            : key === "email"
              ? "email"
              : "name"
        }
        value={form[key]}
        onChange={(event) => updateField(key, event.target.value)}
        required
      />
    </div>
  );

  const finishLogin = (result: AuthResponse) => {
    if (!result.token || !result.user) {
      throw new Error("Login response is missing the token or user.");
    }

    localStorage.setItem("vc-token", result.token);

    actions.setAuthenticatedUser(
      result.user.name,
      result.user.email
    );

    toast.success("Welcome to Volunteer Connect!");
    navigate({ to: "/" });
  };

  const signUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const validation = signupSchema.safeParse(form);

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ?? "Please check your details."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const result: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Could not create your account.");
      }

      // Log in automatically after creating the account.
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: validation.data.email,
          password: validation.data.password,
        }),
      });

      const loginResult: AuthResponse = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(
          loginResult.message ??
            "Account created. Please sign in with your new account."
        );
      }

      finishLogin(loginResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cannot connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!form.email.trim() || !form.password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const result: AuthResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ?? "Email or password is incorrect."
        );
      }

      finishLogin(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cannot connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-hero p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-end">
        <img
          src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=70"
          alt="Volunteers working together"
          className="absolute inset-0 size-full object-cover opacity-30"
        />

        <div className="relative">
          <h1 className="text-5xl font-semibold">
            Small Actions.
            <br />
            Big Change.
          </h1>
          <p className="mt-3 max-w-md opacity-90">
            Find causes you love, track your hours and see the difference
            you make.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-xl bg-coral text-coral-foreground">
              <HeartHandshake />
            </span>
            <span className="font-display text-xl font-bold text-primary">
              VOLUNTEER CONNECT
            </span>
          </div>

          <Tabs
            defaultValue="signin"
            onValueChange={() => setError(null)}
          >
            <TabsList className="w-full">
              <TabsTrigger value="signin" className="flex-1">
                Sign in
              </TabsTrigger>
              <TabsTrigger value="signup" className="flex-1">
                Sign up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={signIn} className="space-y-3 pt-3" noValidate>
                {field("email", "Email")}
                {field("password", "Password")}

                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={signUp} className="space-y-3 pt-3" noValidate>
                {field("name", "Name")}
                {field("email", "Email")}
                {field("password", "Password (minimum 8 characters)")}

                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="my-4 text-center text-xs text-muted-foreground">
            or
          </div>

          <Button
            variant="coral"
            className="w-full"
            disabled={loading}
            onClick={() => {
              localStorage.removeItem("vc-token");
              actions.guest();
              toast.success("Exploring in guest demo mode");
              navigate({ to: "/" });
            }}
          >
            Continue as guest
          </Button>
        </div>
      </div>
    </div>
  );
}
