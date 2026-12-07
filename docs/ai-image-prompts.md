# AI image prompts: Kesar & Co. demo

The site currently uses Wikimedia Commons placeholder photos (credits at `/photo-credits`). They are real photos, but they vary in quality and style. To get one consistent, studio-quality look, generate the images below and save each with the **exact filename** shown. Then copy the files over the existing ones. No code change is needed.

- Product and hamper images go in `public/products/`. Category images go in `public/categories/`.
- Format: **square 1:1, at least 1000×1000, JPG**.
- After replacing photos, delete the matching entries from `lib/data/photo-credits.json`, or delete the whole page once all photos are yours.

## 1. Shared style (paste before every prompt)

> Professional e-commerce food photography, square 1:1. Soft diffused daylight from the upper left, gentle natural shadow. Clean off-white seamless background with a subtle cool grey tint (#F6F9FC). Served in a plain matte white ceramic bowl or on a white plate. Shallow depth of field, crisp focus on the food, true-to-life colours, appetising, minimal props. No text, no logos, no labels, no hands, no packaging brand names. Shot on a 100mm macro lens, high detail, 4k.

For the **second image** of each product (`-2.jpg`), add:

> Alternate angle: close-up 45° macro of the texture, a few pieces scattered on the surface beside the bowl.

For **hampers**, use this style instead:

> Premium Indian festive gift hamper, top-down 3/4 view, rigid matte white gift box with lid set beside it, neat compartments, thin natural twine, off-white background with a cool grey tint (#F6F9FC), soft daylight, no text, no logos.

## 2. Dry fruits & nuts

| File | Subject |
| --- | --- |
| `california-almonds.jpg` / `-2` | Whole raw California almonds, glossy brown skins, heaped in the bowl |
| `w240-cashews.jpg` / `-2` | Large whole W240 cashew nuts, creamy ivory, unbroken |
| `iranian-pistachios.jpg` / `-2` | Roasted salted pistachios in split shells, green kernels visible |
| `kashmiri-walnuts.jpg` / `-2` | Light golden walnut kernel halves, a couple of whole walnuts beside |
| `afghani-black-raisins.jpg` / `-2` | Long seedless black raisins, slightly glossy, dark purple-black |
| `medjool-dates.jpg` / `-2` | Plump soft Medjool dates, wrinkled glossy brown skin, one split open |
| `anjeer-dried-figs.jpg` / `-2` | Dried figs (anjeer), flattened round, golden-brown, one torn open to show seeds |
| `peri-peri-makhana.jpg` / `-2` | Roasted fox nuts (makhana) dusted with red peri-peri seasoning |
| `trail-mix.jpg` / `-2` | Mix of almonds, cashews, raisins, pumpkin seeds and cranberries |

## 3. Masalas & spice blends

All masalas: *a fine powder mounded in a small white bowl, a small wooden spoon resting beside it, a few whole spices scattered.*

| File | Subject |
| --- | --- |
| `goda-masala.jpg` / `-2` | Dark brown Maharashtrian goda masala; whole spices: dried coconut flakes, sesame, cloves, stone flower |
| `garam-masala.jpg` / `-2` | Medium brown garam masala; whole cinnamon, cardamom, cloves, black pepper, star anise |
| `kashmiri-chilli-powder.jpg` / `-2` | Deep red Kashmiri chilli powder; a few whole dried red chillies |
| `kanda-lasun-masala.jpg` / `-2` | Coarse red-brown onion-garlic masala; dried onion flakes and garlic cloves beside |
| `sambar-masala.jpg` / `-2` | Ochre sambar powder; curry leaves, dried red chilli, toor dal grains |
| `chaat-masala.jpg` / `-2` | Light tan chaat masala; dried mango slices, cumin seeds |
| `malvani-masala.jpg` / `-2` | Dark red-brown coastal Malvani masala; whole dried chillies, coriander seeds |
| `lakadong-turmeric.jpg` / `-2` | Bright golden turmeric powder; two fresh turmeric roots, one cut open |
| `pav-bhaji-masala.jpg` / `-2` | Red-brown pav bhaji masala; whole dried chillies, black cardamom |
| `metkut.jpg` / `-2` | Pale beige fine metkut powder (roasted lentil and rice blend); a few lentils beside |

## 4. Traditional snacks

| File | Subject |
| --- | --- |
| `bhakarwadi.jpg` / `-2` | Bhakarwadi: crisp golden spiral pinwheel snacks with a spiced filling, piled in a bowl |
| `bhajani-chakli.jpg` / `-2` | Bhajani chakli: crunchy golden-brown spiral murukku with ridged edges |
| `shankarpali.jpg` / `-2` | Shankarpali: small diamond-shaped golden fried biscuits |
| `poha-chivda.jpg` / `-2` | Poha chivda: thin crisp flattened rice with peanuts, curry leaves, cashews, turmeric-yellow |
| `banana-chips.jpg` / `-2` | Kerala banana chips: thin round golden-yellow chips fried in coconut oil |
| `masala-peanuts.jpg` / `-2` | Masala peanuts: peanuts in a crunchy red-orange spiced besan coating |
| `nylon-sev.jpg` / `-2` | Nylon sev: very fine, thin, crisp yellow gram-flour noodles in a loose nest |
| `methi-mathri.jpg` / `-2` | Baked methi mathri: round flaky crackers flecked with green fenugreek leaves |
| `moong-dal-namkeen.jpg` / `-2` | Moong dal namkeen: crunchy fried yellow split mung beans, lightly salted |

## 5. Sweets & laddoos

| File | Subject |
| --- | --- |
| `dink-laddoo.jpg` / `-2` | Dink laddoo: dark brown round laddoos studded with edible gum, dry fruits, coconut |
| `besan-laddoo.jpg` / `-2` | Besan laddoo: golden-yellow gram-flour laddoos, each topped with a sliver of pistachio |
| `peanut-chikki.jpg` / `-2` | Peanut chikki: glossy jaggery brittle squares packed with roasted peanuts |
| `dry-fruit-chikki.jpg` / `-2` | Dry fruit chikki: jaggery brittle slabs with almonds, cashews, pistachios |
| `date-nut-laddoo.jpg` / `-2` | Sugar-free date and nut laddoos: dark sticky balls with chopped nuts, rolled in desiccated coconut |
| `coconut-barfi.jpg` / `-2` | Coconut barfi: soft white squares of fresh coconut fudge, cardamom specks |

## 6. Pickles & chutneys

Pickles: *in a short clear glass jar with the lid set aside, oil glistening, a small white ceramic spoon.*

| File | Subject |
| --- | --- |
| `mango-pickle.jpg` / `-2` | Raw mango pickle (kairi lonche): green mango pieces in red chilli and mustard oil masala |
| `lemon-pickle.jpg` / `-2` | Sweet and sour lemon pickle: soft yellow-brown lemon quarters in syrupy masala |
| `garlic-chutney.jpg` / `-2` | Dry garlic chutney: coarse red powder with coconut and garlic, in a small bowl |
| `peanut-chutney.jpg` / `-2` | Peanut chutney powder: coarse beige-brown powder with sesame and red chilli flecks |
| `mixed-pickle.jpg` / `-2` | Mixed vegetable pickle: carrot, lime, green chilli and mango pieces in oil masala |
| `green-chilli-thecha.jpg` / `-2` | Green chilli thecha: coarse crushed green chilli, garlic and peanuts, rustic texture |

## 7. Gift hampers (`public/products/`)

| File | Subject |
| --- | --- |
| `hamper-diwali-delight-box.jpg` | Diwali box: besan laddoos, kaju katli, chakli, a small jar of masala, two lit clay diyas beside the box |
| `hamper-healthy-nuts-hamper.jpg` | Four compartments of almonds, cashews, pistachios and walnuts |
| `hamper-spice-starter-kit.jpg` | Six small glass jars of different coloured spice powders in a row inside the box |
| `hamper-corporate-gift-box.jpg` | Minimal matte white box with dry fruits, chikki and a blank white card for a logo |
| `hamper-festive-sweets-tray.jpg` | Round tray of assorted Indian sweets: laddoos, barfi, kaju katli |

## 8. Category tiles (`public/categories/`)

| File | Subject |
| --- | --- |
| `dry-fruits-nuts.jpg` | Overhead flat-lay of small bowls of almonds, cashews, pistachios, raisins and dates |
| `masalas-spice-blends.jpg` | Overhead flat-lay of six small bowls of coloured spice powders with whole spices |
| `traditional-snacks.jpg` | Overhead flat-lay of bowls of chakli, bhakarwadi, chivda and banana chips |
| `sweets-laddoos.jpg` | Assorted laddoos and barfi on a white plate |
| `pickles-chutneys.jpg` | Three small glass jars of mango, lemon and mixed pickle |
| `gift-hampers.jpg` | Open festive gift box with sweets and dry fruits, twine bow |
