ALTER POLICY "Admins manage partners" ON public.partners
  USING (public.has_role(auth.uid(), 'admin') AND user_id IS DISTINCT FROM auth.uid())
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND user_id IS DISTINCT FROM auth.uid());

ALTER POLICY "Admins manage negotiated prices" ON public.partner_package_prices
  USING (public.has_role(auth.uid(), 'admin') AND EXISTS (SELECT 1 FROM public.partners p WHERE p.id = partner_id AND p.user_id IS DISTINCT FROM auth.uid()))
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND EXISTS (SELECT 1 FROM public.partners p WHERE p.id = partner_id AND p.user_id IS DISTINCT FROM auth.uid()));

ALTER POLICY "Admins update invoices" ON public.partner_invoices
  USING (public.has_role(auth.uid(), 'admin') AND EXISTS (SELECT 1 FROM public.partners p WHERE p.id = partner_id AND p.user_id IS DISTINCT FROM auth.uid()))
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND EXISTS (SELECT 1 FROM public.partners p WHERE p.id = partner_id AND p.user_id IS DISTINCT FROM auth.uid()));

ALTER POLICY "Admins insert subscriptions" ON public.subscriptions
  WITH CHECK (private.is_app_admin(auth.uid()) AND user_id IS DISTINCT FROM auth.uid());
ALTER POLICY "Admins update subscriptions" ON public.subscriptions
  USING (private.is_app_admin(auth.uid()) AND user_id IS DISTINCT FROM auth.uid())
  WITH CHECK (private.is_app_admin(auth.uid()) AND user_id IS DISTINCT FROM auth.uid());

CREATE OR REPLACE FUNCTION public.partner_verify_invoice(_invoice_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_invoice public.partner_invoices%ROWTYPE;
  v_owner uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only admins can verify partner invoices';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(_invoice_id::text, 9));
  SELECT * INTO v_invoice FROM public.partner_invoices WHERE id = _invoice_id FOR UPDATE;
  IF NOT FOUND OR v_invoice.payment_status <> 'pending' THEN
    RETURN false;
  END IF;
  SELECT user_id INTO v_owner FROM public.partners WHERE id = v_invoice.partner_id FOR UPDATE;
  IF v_owner = auth.uid() THEN
    RAISE EXCEPTION 'Administrators cannot approve their own partner invoices';
  END IF;
  UPDATE public.partner_invoices SET payment_status = 'paid', paid_at = now() WHERE id = _invoice_id;
  INSERT INTO public.partner_credit_wallets (partner_id, balance, lifetime_purchased, avg_cost_per_credit)
  VALUES (v_invoice.partner_id, v_invoice.credits, v_invoice.credits, v_invoice.unit_price)
  ON CONFLICT (partner_id) DO UPDATE
    SET balance = public.partner_credit_wallets.balance + v_invoice.credits,
        lifetime_purchased = public.partner_credit_wallets.lifetime_purchased + v_invoice.credits,
        avg_cost_per_credit = v_invoice.unit_price, updated_at = now();
  INSERT INTO public.partner_credit_transactions (partner_id, kind, credits, amount_inr, idempotency_key, invoice_id)
  VALUES (v_invoice.partner_id, 'purchase', v_invoice.credits, v_invoice.total, 'invoice:' || _invoice_id::text, _invoice_id)
  ON CONFLICT (partner_id, idempotency_key, kind) DO NOTHING;
  RETURN true;
END;
$function$;