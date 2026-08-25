import { Resend } from "resend";
import { formatHkd } from "./validation";

function mailer() {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) throw new Error("Email delivery is not configured.");
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendVerificationEmail(email: string, token: string) {
  const url = new URL("/verify", process.env.APP_URL ?? "http://localhost:3000"); url.searchParams.set("token", token);
  await mailer().emails.send({ from: process.env.RESEND_FROM_EMAIL!, to: email, subject: "Verify your Flight Tracker alert", html: `<p>Confirm this email address to activate your price alert.</p><p><a href="${url}">Verify email and manage alert</a></p><p>This link expires in 24 hours.</p>` });
}

export async function sendPriceMatchEmail(input: { email: string; airline: string; origin: string; destination: string; priceHkd: number; manageToken: string }) {
  const url = new URL("/manage", process.env.APP_URL ?? "http://localhost:3000"); url.searchParams.set("token", input.manageToken);
  await mailer().emails.send({ from: process.env.RESEND_FROM_EMAIL!, to: input.email, subject: `Price match: ${input.origin} to ${input.destination}`, html: `<p>Your ${input.airline} flight from ${input.origin} to ${input.destination} is now ${formatHkd(input.priceHkd)}.</p><p><a href="${url}">Manage or unsubscribe from alerts</a></p><p>Prices can change before booking.</p>` });
}
