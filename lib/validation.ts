import { z } from "zod";

const airport = z.string().trim().regex(/^[A-Za-z]{3}$/, "Use a 3-letter airport code").transform((value) => value.toUpperCase());

export const searchSchema = z.object({
  origin: airport,
  destination: airport,
  departureDate: z.string().date(),
  returnDate: z.string().date().optional().or(z.literal("")),
  tripType: z.enum(["one_way", "round_trip"])
}).superRefine((value, ctx) => {
  if (value.origin === value.destination) ctx.addIssue({ code: "custom", message: "Origin and destination must differ", path: ["destination"] });
  if (value.tripType === "round_trip" && !value.returnDate) ctx.addIssue({ code: "custom", message: "A return date is required", path: ["returnDate"] });
  if (value.returnDate && value.returnDate < value.departureDate) ctx.addIssue({ code: "custom", message: "Return date must follow departure date", path: ["returnDate"] });
});

export const alertSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
  offer: z.object({
    id: z.string().min(1), airline: z.string().min(1), departureAirport: airport, arrivalAirport: airport,
    departureTime: z.string().min(1), arrivalTime: z.string().min(1), durationMinutes: z.number().int().positive(),
    stops: z.number().int().min(0), priceHkd: z.number().positive(), bookingToken: z.string().optional()
  }),
  search: searchSchema,
  minPriceHkd: z.coerce.number().int().positive().optional(),
  maxPriceHkd: z.coerce.number().int().positive().optional(),
  consent: z.literal(true)
}).superRefine((value, ctx) => {
  const min = value.minPriceHkd;
  const max = value.maxPriceHkd;
  if (!min && !max) ctx.addIssue({ code: "custom", message: "Enter a target price or a price range", path: ["maxPriceHkd"] });
  if (min && max && min > max) ctx.addIssue({ code: "custom", message: "Minimum cannot exceed maximum", path: ["maxPriceHkd"] });
});

export function isPriceMatch(price: number, min?: number | null, max?: number | null) {
  return (!min || price >= min) && (!max || price <= max);
}

export function formatHkd(amount: number) {
  return new Intl.NumberFormat("en-HK", { style: "currency", currency: "HKD", maximumFractionDigits: 0 }).format(amount);
}
