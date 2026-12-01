-- Photo credit for menu images (author + licence, required by Creative Commons).
alter table public.menu_items
  add column if not exists image_credit text,
  add column if not exists image_credit_url text;

-- Openly licensed photos from Wikimedia Commons for the starter menu.
-- Only fills dishes that still have no photo, so admin uploads are never overwritten.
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
