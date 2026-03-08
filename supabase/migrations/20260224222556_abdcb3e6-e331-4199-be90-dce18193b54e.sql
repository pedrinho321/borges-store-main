
-- The newsletter_subscribers INSERT policy with true is intentional for anonymous subscriptions.
-- Adding a rate-limit-friendly constraint: only allow insert if email is provided (non-null).
-- Drop and recreate with a slightly more restrictive check.
DROP POLICY "Anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe with email" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated WITH CHECK (email IS NOT NULL AND email <> '');
