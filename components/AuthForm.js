"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/fetcher";
import { PHONE_REGEX } from "@/lib/constants";
import { AlertIcon, Spinner } from "@/components/icons";

const DEMO_ACCOUNTS = {
  customer: { email: "customer@test.pk", password: "Customer@123" },
  admin: { email: "admin@chaiandgrill.pk", password: "Admin@123" },
};

// One form for both "login" and "signup" modes.
export default function AuthForm({ mode, next = "" }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  // Quick checks in the browser for instant feedback. The server validates again with zod.
  function validate() {
    const found = {};
    if (isSignup && form.name.trim().length < 2) found.name = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter a valid email address.";
    if (isSignup && !PHONE_REGEX.test(form.phone)) found.phone = "Use the format 03XXXXXXXXX (11 digits).";
    if (isSignup) {
      const strong = form.password.length >= 8 && /[A-Za-z]/.test(form.password) && /\d/.test(form.password);
      if (!strong) found.password = "At least 8 characters, with a letter and a number.";
    } else if (!form.password) {
      found.password = "Please enter your password.";
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const body = isSignup ? form : { email: form.email, password: form.password };
      const { user } = await api(`/api/auth/${mode}`, { method: "POST", body });
      // A full page load makes every server component (header, cart, admin links) see the new session.
      window.location.assign(next || (user.role === "admin" ? "/admin" : "/menu"));
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  function fillDemo(kind) {
    setForm((current) => ({ ...current, ...DEMO_ACCOUNTS[kind] }));
    setErrors({});
    setFormError("");
  }

  const field = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: (event) => update(name, event.target.value),
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: `input ${errors[name] ? "input-error" : ""}`,
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{formError}</p>
        </div>
      )}

      {isSignup && (
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input {...field("name")} autoComplete="name" placeholder="e.g. Ahmed Khan" />
          {errors.name && <p id="name-error" className="field-error">{errors.name}</p>}
        </div>
      )}

      <div>
        <label htmlFor="email" className="label">Email</label>
        <input {...field("email")} type="email" autoComplete="email" placeholder="you@example.com" />
        {errors.email && <p id="email-error" className="field-error">{errors.email}</p>}
      </div>

      {isSignup && (
        <div>
          <label htmlFor="phone" className="label">Mobile number</label>
          <input
            {...field("phone")}
            onChange={(event) => update("phone", event.target.value.replace(/\D/g, "").slice(0, 11))}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="03XXXXXXXXX"
          />
          {errors.phone && <p id="phone-error" className="field-error">{errors.phone}</p>}
        </div>
      )}

      <div>
        <label htmlFor="password" className="label">Password</label>
        <input
          {...field("password")}
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "At least 8 characters" : "Your password"}
        />
        {errors.password && <p id="password-error" className="field-error">{errors.password}</p>}
      </div>

      <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting}>
        {submitting && <Spinner />}
        {submitting ? (isSignup ? "Creating account…" : "Logging in…") : isSignup ? "Create account" : "Log in"}
      </button>

      <p className="text-center text-sm text-chai-600">
        {isSignup ? "Already have an account? " : "New to Chai & Grill? "}
        <Link
          href={`/${isSignup ? "login" : "signup"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-grill-700 underline-offset-4 hover:underline"
        >
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>

      {!isSignup && (
        <div className="rounded-2xl border border-dashed border-chai-200 bg-cream-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-chai-600 uppercase">Demo accounts</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => fillDemo("customer")} className="btn btn-outline btn-sm">
              Fill customer
            </button>
            <button type="button" onClick={() => fillDemo("admin")} className="btn btn-outline btn-sm">
              Fill admin
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
