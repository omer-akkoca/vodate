import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useSignInWithEmail, useSignInWithGoogle } from "../actions/auth";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import { translateError } from "../lib/authErrors";
import { loginSchema, type LoginFormValues } from "../schemas/auth";
import { clearAuthError } from "../store/slices/authSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const accessError = useAppSelector((state) => state.auth.error);
  const [showPassword, setShowPassword] = useState(false);

  const emailSignIn = useSignInWithEmail();
  const googleSignIn = useSignInWithGoogle();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const busy = emailSignIn.isPending || googleSignIn.isPending;

  const resetErrors = () => {
    dispatch(clearAuthError());
    emailSignIn.reset();
    googleSignIn.reset();
  };

  const onSubmit = (values: LoginFormValues) => {
    resetErrors();
    emailSignIn.mutate(values);
  };

  const onGoogle = () => {
    resetErrors();
    googleSignIn.mutate();
  };

  const requestError = emailSignIn.error ?? googleSignIn.error;
  const errorMessage =
    accessError ?? (requestError ? translateError(requestError) : null);

  return (
    <main className="grid min-h-screen place-items-center bg-muted p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-semibold">Votade Admin</CardTitle>
          <CardDescription>Devam etmek için giriş yapın</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              <FiAlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="ornek@votade.com"
                aria-invalid={!!errors.email}
                disabled={busy}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Şifre</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pr-9"
                  aria-invalid={!!errors.password}
                  disabled={busy}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {showPassword ? (
                    <FiEyeOff className="size-4" />
                  ) : (
                    <FiEye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {emailSignIn.isPending ? "Giriş yapılıyor..." : "Giriş yap"}
            </Button>
          </form>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground uppercase">veya</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={onGoogle}
            disabled={busy}
          >
            <FcGoogle className="size-5" />
            {googleSignIn.isPending
              ? "Yönlendiriliyor..."
              : "Google ile giriş yap"}
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
