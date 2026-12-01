-- Which provider settled an online payment: a real Razorpay payment, or the
-- clearly-labelled demo mode used for showcasing (no money moves).
alter table public.orders
  add column payment_provider text check (payment_provider in ('razorpay', 'demo'));

update public.orders set payment_provider = 'razorpay' where payment_status = 'paid' and razorpay_payment_id is not null;
