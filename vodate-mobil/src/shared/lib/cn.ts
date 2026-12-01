import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names and resolves conflicting Tailwind classes (last wins). */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
