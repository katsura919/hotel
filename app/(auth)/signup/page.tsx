import { signup } from "@/app/(auth)/actions"
import { AuthForm } from "@/app/(auth)/auth-form"

export default function SignupPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <AuthForm mode="signup" action={signup} />
    </main>
  )
}
