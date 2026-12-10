import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { mapAuthError } from "../lib/mapAuthError";
import { signUpSchema, type SignUpForm } from "../schemas/auth.schema";
import { useSignUpWithPassword } from "./useSignUp";

/** Sign-up form state + submit. */
export const useSignUpForm = () => {
  const form = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", passwordConfirm: "" },
  });
  const signUp = useSignUpWithPassword();

  const submit = form.handleSubmit(({ email, password }) => {
    signUp.mutate({ email, password });
  });
  const onSubmit = () => {
    void submit();
  };

  return {
    control: form.control,
    onSubmit,
    isSubmitting: signUp.isPending,
    errorKey: signUp.error ? mapAuthError(signUp.error) : null,
    // Account created but no session: e-mail confirmation is required.
    needsEmailConfirmation: signUp.isSuccess && signUp.data === null,
  };
};
