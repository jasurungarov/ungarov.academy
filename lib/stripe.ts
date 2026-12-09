import "server-only";
import Stripe from 'stripe'

// Temporary server-side compatibility with the existing Vercel environment.
// Configure STRIPE_SECRET_KEY, rotate the old key, then remove the fallback.
const secret = process.env.STRIPE_SECRET_KEY ?? process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY;
if (!secret) throw new Error("Missing Stripe server secret");
const stripe = new Stripe(secret, { apiVersion: '2026-06-24.dahlia' });

export default stripe;
