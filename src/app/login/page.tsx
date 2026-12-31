import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center bg-warm-50">
        <div className="text-warm-500">Loading...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
