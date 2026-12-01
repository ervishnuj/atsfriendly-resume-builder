-- Privileged execution only. No roles or real financial rows are changed.
-- The final exception deliberately rolls back every synthetic fixture.
DO $$
DECLARE
  admin_id uuid;
  v_partner_id uuid := gen_random_uuid();
  invoice_id uuid := gen_random_uuid();
  plan_id uuid;
  affected integer;
BEGIN
  SELECT user_id INTO admin_id FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  SELECT id INTO plan_id FROM public.subscription_plans LIMIT 1;
  IF admin_id IS NULL OR plan_id IS NULL THEN RAISE EXCEPTION 'QA requires existing administrator and plan'; END IF;
  INSERT INTO public.partners(id,user_id,business_name,email,partner_code,status)
  VALUES(v_partner_id,admin_id,'Self grant QA','qa-self-grant@example.invalid',v_partner_id::text,'active');
  INSERT INTO public.partner_invoices(id,partner_id,invoice_number,package_name,credits,unit_price,subtotal,total)
  VALUES(invoice_id,v_partner_id,invoice_id::text,'QA',30,25,750,750);
  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',admin_id,'role','authenticated')::text,true);
  SET LOCAL ROLE authenticated;
  BEGIN
    INSERT INTO public.partners(user_id,business_name,email,partner_code)
    VALUES(admin_id,'Denied QA','qa-denied@example.invalid',gen_random_uuid()::text);
    RAISE EXCEPTION 'FAIL: administrator self-link insert permitted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  UPDATE public.partners SET status='active' WHERE id=v_partner_id;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'FAIL: administrator self-link update permitted'; END IF;
  UPDATE public.partner_invoices SET credits=99999 WHERE id=invoice_id;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'FAIL: own invoice credit edit permitted'; END IF;
  BEGIN
    PERFORM public.partner_verify_invoice(invoice_id);
    RAISE EXCEPTION 'FAIL: own invoice verification permitted';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'Administrators cannot approve their own partner invoices' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO public.subscriptions(user_id,plan_id,status,start_date,end_date)
    VALUES(admin_id,plan_id,'ACTIVE',now(),now()+interval '100 years');
    RAISE EXCEPTION 'FAIL: self subscription insert permitted';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RESET ROLE;
  IF EXISTS(SELECT 1 FROM public.partner_credit_wallets w WHERE w.partner_id=v_partner_id) THEN
    RAISE EXCEPTION 'FAIL: unexpected wallet';
  END IF;
  RAISE EXCEPTION 'PASS: self-linking, own invoice edits/verification and self subscriptions denied; fixtures rolled back';
END $$;