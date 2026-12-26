import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/app/AuthForm";
import { pageHead } from "@/lib/search";

export const Route = createFileRoute("/signup")({
  head: () => pageHead("Sign up", "Create your NutriPro Track account with a USM email."),
  component: () => <AuthForm mode="signup" />,
});
