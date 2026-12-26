import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/app/AuthForm";
import { pageHead } from "@/lib/search";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Log in", "Log in to NutriPro Track with your USM email."),
  component: () => <AuthForm mode="login" />,
});
