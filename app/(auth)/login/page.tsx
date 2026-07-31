import { login } from "@/app/(auth)/actions"
import { AuthForm } from "@/app/(auth)/auth-form"

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <AuthForm mode="login" action={login} />
    </main>
  )
}
