-- Coconut Canteen's starter menu. Admins can edit, hide, delete and add photos from /admin/menu.
-- (Demo partner restaurants and their menus are created by migration 20261204000000.)
insert into public.menu_items (restaurant_id, name, description, price, category, is_veg)
select r.id, v.name, v.description, v.price, v.category, v.is_veg
  from public.restaurants r, (values
  ('Masala Dosa', 'Crisp rice-lentil crepe filled with spiced potato, served with coconut chutney and sambar.', 60, 'Breakfast', true),
  ('Idli Sambar (3 pcs)', 'Steamed rice cakes with piping hot sambar and two chutneys.', 45, 'Breakfast', true),
  ('Appam with Veg Stew', 'Lacy fermented rice pancakes with a mild coconut-milk vegetable stew.', 70, 'Breakfast', true),
  ('Puttu & Kadala Curry', 'Steamed rice and coconut cylinders with black chickpea curry.', 55, 'Breakfast', true),
  ('Kerala Meals', 'Rice, sambar, rasam, thoran, avial, pickle, papadam and payasam.', 90, 'Meals', true),
  ('Chicken Biryani', 'Malabar-style biryani with jeerakasala rice, raita and pickle.', 150, 'Meals', false),
  ('Fish Curry Meals', 'Rice with tangy Kerala fish curry, thoran and papadam.', 130, 'Meals', false),
  ('Parotta & Chicken Curry', 'Two flaky Kerala parottas with a rich chicken curry.', 110, 'Meals', false),
  ('Veg Fried Rice', 'Wok-tossed rice with vegetables and spring onion.', 90, 'Meals', true),
  ('Chicken 65', 'Spicy, crisp fried chicken bites with curry leaves.', 120, 'Snacks', false),
  ('Gobi Manchurian', 'Crispy cauliflower tossed in a tangy Indo-Chinese sauce.', 90, 'Snacks', true),
  ('Pazham Pori (2 pcs)', 'Ripe plantain fritters, a Kerala tea-time classic.', 30, 'Snacks', true),
  ('Samosa (2 pcs)', 'Crisp pastry with spiced potato and peas, with mint chutney.', 30, 'Snacks', true),
  ('Filter Coffee', 'Strong South Indian decoction coffee with frothy milk.', 25, 'Drinks', true),
  ('Fresh Lime Soda', 'Sweet, salted or mixed. Your call.', 30, 'Drinks', true),
  ('Tender Coconut Shake', 'Tender coconut flesh blended with chilled coconut water.', 60, 'Drinks', true),
  ('Palada Payasam', 'Slow-cooked rice flakes in sweetened milk.', 50, 'Desserts', true),
  ('Ice Cream Sundae', 'Vanilla and chocolate scoops with nuts and syrup.', 70, 'Desserts', true)
  ) as v(name, description, price, category, is_veg)
 where r.slug = 'coconut';

-- Starter photos (same as migration 20261202000000, which runs before this seed on a fresh reset).
update public.menu_items m
   set image_url = p.url, image_credit = p.credit, image_credit_url = p.page
  from (values
    ('Masala Dosa', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Masala_Dosa_2023.jpg/960px-Masala_Dosa_2023.jpg', 'Photo: Yakshitha (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Masala_Dosa_2023.jpg'),
    ('Idli Sambar (3 pcs)', 'https://upload.wikimedia.org/wikipedia/commons/1/11/Idli_Sambar.JPG', 'Photo: Soumya dey at English Wikipedia (CC BY-SA 3.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Idli_Sambar.JPG'),
    ('Appam with Veg Stew', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/GKN_Appam_Veg_Stew_DSC_1292.JPG/960px-GKN_Appam_Veg_Stew_DSC_1292.JPG', 'Photo: Pranchiyettan (CC BY-SA 2.5 in), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:GKN_Appam_Veg_Stew_DSC_1292.JPG'),
    ('Puttu & Kadala Curry', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Puttu_with_kadala_curry.jpg/960px-Puttu_with_kadala_curry.jpg', 'Photo: Jackson John 10 (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Puttu_with_kadala_curry.jpg'),
    ('Kerala Meals', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Sadhya_DSW.jpg/960px-Sadhya_DSW.jpg', 'Photo: Augustus Binu (CC BY-SA 3.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sadhya_DSW.jpg'),
    ('Chicken Biryani', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Malabar_Chicken_Biryani_Kerala_Style.jpg/960px-Malabar_Chicken_Biryani_Kerala_Style.jpg', 'Photo: Nita Abbey (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Malabar_Chicken_Biryani_Kerala_Style.jpg'),
    ('Fish Curry Meals', 'https://upload.wikimedia.org/wikipedia/commons/4/43/Kerala_Fish_Curry.jpg', 'Photo: blackmoon (CC BY 2.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Kerala_Fish_Curry.jpg'),
    ('Parotta & Chicken Curry', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Kerala_Parantha_and_Desi_Chicken.jpg/960px-Kerala_Parantha_and_Desi_Chicken.jpg', 'Photo: Choudhuryabir (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Kerala_Parantha_and_Desi_Chicken.jpg'),
    ('Veg Fried Rice', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Vegetable_fried_rice_from_Kerala.jpg/960px-Vegetable_fried_rice_from_Kerala.jpg', 'Photo: Ganesh Mohan T (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Vegetable_fried_rice_from_Kerala.jpg'),
    ('Chicken 65', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Chicken_65.jpg/960px-Chicken_65.jpg', 'Photo: Charles Haynes (CC BY-SA 2.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Chicken_65.jpg'),
    ('Gobi Manchurian', 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Gobi_manchurian.jpg', 'Photo: scaredy_kat (CC BY 2.5), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Gobi_manchurian.jpg'),
    ('Pazham Pori (2 pcs)', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Banana_Fritters_and_tea.jpg/960px-Banana_Fritters_and_tea.jpg', 'Photo: Iloveporotta (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Banana_Fritters_and_tea.jpg'),
    ('Samosa (2 pcs)', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg/960px-Samosas%2C_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_%2801%29.jpg', 'Photo: Moheen Reeyad (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Samosas,_snack_food_at_Wikipedia%27s_16th_Birthday_celebration_in_Chittagong_(01).jpg'),
    ('Filter Coffee', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Filter_kaapi.JPG/960px-Filter_kaapi.JPG', 'Photo: Vallari.a (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Filter_kaapi.JPG'),
    ('Fresh Lime Soda', 'https://upload.wikimedia.org/wikipedia/commons/8/82/Shikanji-_served_with_pomegranate%2Cgrated_apple_and_mint.jpg', 'Photo: Kanikatwl (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Shikanji-_served_with_pomegranate,grated_apple_and_mint.jpg'),
    ('Tender Coconut Shake', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Young_Coconut_Drink.jpg/960px-Young_Coconut_Drink.jpg', 'Photo: Shameelnurani313 (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Young_Coconut_Drink.jpg'),
    ('Palada Payasam', 'https://upload.wikimedia.org/wikipedia/commons/d/da/Palada_Payasam.jpg', 'Photo: Pooja Kabirdas (CC BY-SA 4.0), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Palada_Payasam.jpg'),
    ('Ice Cream Sundae', 'https://upload.wikimedia.org/wikipedia/commons/a/ae/StrawberrySundae.jpg', 'Photo: Ken Hammond, USDA (public domain), via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:StrawberrySundae.jpg')
  ) as p(name, url, credit, page)
 where m.name = p.name and m.image_url is null;
