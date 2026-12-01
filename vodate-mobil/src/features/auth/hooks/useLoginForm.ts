import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { mapAuthError } from "../lib/mapAuthError";
import { signInSchema, type SignInForm } from "../schemas/auth.schema";
import { useSignInWithPassword } from "./useSignIn";

/** E-mail / password form state + submit. */
export const useLoginForm = () => {
  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const signIn = useSignInWithPassword();

  const submit = form.handleSubmit((values) => {
    signIn.mutate(values);
  });
  const onSubmit = () => {
    void submit();
  };

  return {
    control: form.control,
    onSubmit,
    isSubmitting: signIn.isPending,
    errorKey: signIn.error ? mapAuthError(signIn.error) : null,
  };
};
