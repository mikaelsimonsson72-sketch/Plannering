/* ====== Statisk data: recept, tips, listor, teman ====== */

// Kategori-index för inköpslistor (matchar LISTS.food.cats i app.js)
// 0 Frukt & grönt, 1 Mejeri, 2 Kött & fisk, 3 Skafferi, 4 Frysen, 5 Bröd, 6 Övrigt
// Alla recept är fria från fläsk och skaldjur. Kolla alltid innehållsförteckningen på buljong, korv m.m.
const RECIPES = [
  { id: 'r1', title: 'Linsgryta med kokos', emoji: '🍛', time: '30 min', cost: 12, tags: ['Vegan', 'Frysvänlig', 'Billig'],
    ing: [['Röda linser', '3 dl', 3], ['Kokosmjölk', '1 burk', 3], ['Krossade tomater', '1 burk', 3], ['Gul lök', '1 st', 0], ['Vitlök', '2 klyftor', 0], ['Curry', '2 msk', 3], ['Ris', '3 dl', 3]],
    steps: ['Fräs hackad lök och vitlök i olja med curry.', 'Tillsätt linser, tomater, kokosmjölk och 3 dl vatten.', 'Koka 15–20 min tills linserna är mjuka. Smaka av med salt.', 'Koka ris. Portionera i lådor – gryta och ris separat om du vill.'] },
  { id: 'r2', title: 'Krämig kycklingpasta', emoji: '🍝', time: '25 min', cost: 22, tags: ['Kyckling', 'Frysvänlig'],
    ing: [['Kycklingfilé', '400 g', 2], ['Pasta', '300 g', 3], ['Matlagningsgrädde', '2 dl', 1], ['Spenat (fryst)', '200 g', 4], ['Vitlök', '2 klyftor', 0], ['Parmesan', '1 dl', 1]],
    steps: ['Koka pastan.', 'Stek kycklingen i bitar med vitlök.', 'Häll i grädde och spenat, låt sjuda 5 min.', 'Blanda med pastan och toppa med parmesan.'] },
  { id: 'r3', title: 'Chili sin carne', emoji: '🌶️', time: '35 min', cost: 14, tags: ['Vegetariskt', 'Vegan', 'Frysvänlig', 'Billig'],
    ing: [['Kidneybönor', '1 burk', 3], ['Svarta bönor', '1 burk', 3], ['Majs', '1 burk', 3], ['Krossade tomater', '2 burkar', 3], ['Paprika', '1 st', 0], ['Gul lök', '1 st', 0], ['Chilipulver & spiskummin', '1 msk vardera', 3], ['Ris', '3 dl', 3]],
    steps: ['Fräs lök och paprika med kryddorna.', 'Tillsätt bönor, majs och tomater.', 'Småkoka 20–25 min.', 'Servera med ris. Perfekt att göra dubbelt och frysa.'] },
  { id: 'r4', title: 'Pasta med tomatsås & kikärtor', emoji: '🍅', time: '20 min', cost: 10, tags: ['Vegan', 'Snabb', 'Billig'],
    ing: [['Pasta', '300 g', 3], ['Krossade tomater', '1 burk', 3], ['Kikärtor', '1 burk', 3], ['Vitlök', '2 klyftor', 0], ['Basilika/oregano', '1 tsk', 3]],
    steps: ['Koka pastan.', 'Fräs vitlök, tillsätt tomater, kikärtor och örter. Sjud 10 min.', 'Blanda med pastan. Toppa med riven ost om du vill.'] },
  { id: 'r5', title: 'Stekt ris med ägg & grönsaker', emoji: '🍳', time: '20 min', cost: 11, tags: ['Vegetariskt', 'Snabb', 'Billig'],
    ing: [['Kokt ris (gärna gårdagens)', '4 dl', 3], ['Ägg', '3 st', 1], ['Frysta wokgrönsaker', '300 g', 4], ['Sojasås', '3 msk', 3], ['Vitlök', '1 klyfta', 0]],
    steps: ['Stek grönsaker och vitlök i het panna.', 'Skjut åt sidan, rör ihop äggen.', 'Tillsätt riset och sojasåsen, stek 5 min.'] },
  { id: 'r6', title: 'Kikärtscurry med spenat', emoji: '🥘', time: '30 min', cost: 13, tags: ['Vegan', 'Frysvänlig', 'Billig'],
    ing: [['Kikärtor', '2 burkar', 3], ['Kokosmjölk', '1 burk', 3], ['Krossade tomater', '1 burk', 3], ['Spenat (fryst)', '200 g', 4], ['Currypasta/curry', '2 msk', 3], ['Ris', '3 dl', 3]],
    steps: ['Fräs currypastan i olja.', 'Tillsätt tomater, kokosmjölk och kikärtor. Sjud 15 min.', 'Rör ner spenaten sista minuterna. Servera med ris.'] },
  { id: 'r7', title: 'Nötfärssås med spagetti', emoji: '🍝', time: '35 min', cost: 20, tags: ['Nöt', 'Frysvänlig'],
    ing: [['Nötfärs', '400 g', 2], ['Spagetti', '300 g', 3], ['Krossade tomater', '1 burk', 3], ['Gul lök', '1 st', 0], ['Morot', '2 st', 0], ['Tomatpuré', '2 msk', 3]],
    steps: ['Fräs färs, lök och riven morot.', 'Tillsätt tomatpuré, tomater och krydda. Sjud 20 min.', 'Servera över spagetti. Frys in extra sås.'] },
  { id: 'r8', title: 'Ugnsbakad kyckling & rotfrukter', emoji: '🍗', time: '45 min', cost: 24, tags: ['Kyckling', 'Lätt'],
    ing: [['Kycklinglår', '600 g', 2], ['Potatis', '600 g', 0], ['Morötter', '3 st', 0], ['Rödlök', '1 st', 0], ['Olivolja & kryddor', '', 3]],
    steps: ['Sätt ugnen på 200°C.', 'Skär rotfrukterna i bitar, blanda med olja och krydda, lägg i långpanna.', 'Lägg kycklingen ovanpå. Baka 35–40 min.'] },
  { id: 'r9', title: 'Bönquesadillas', emoji: '🌮', time: '15 min', cost: 12, tags: ['Vegetariskt', 'Snabb', 'Billig'],
    ing: [['Tortillabröd', '4 st', 5], ['Svarta bönor', '1 burk', 3], ['Riven ost', '2 dl', 1], ['Majs', '1/2 burk', 3], ['Salsa', '1 dl', 3]],
    steps: ['Fördela bönor, majs, salsa och ost på hälften av tortillan.', 'Vik ihop och stek i torr panna tills krispig.', 'Skär i trianglar. Kan värmas i micro dagen efter.'] },
  { id: 'r10', title: 'Tonfiskpasta', emoji: '🐟', time: '15 min', cost: 15, tags: ['Fisk', 'Snabb'],
    ing: [['Pasta', '300 g', 3], ['Tonfisk i vatten', '2 burkar', 3], ['Crème fraiche', '1 dl', 1], ['Majs', '1 burk', 3], ['Citron', '1/2 st', 0]],
    steps: ['Koka pastan.', 'Blanda tonfisk, crème fraiche, majs och citronsaft.', 'Vänd ner pastan och värm i kastrull.'] },
  { id: 'r11', title: 'Ugnsbakad fetapasta', emoji: '🧀', time: '30 min', cost: 19, tags: ['Vegetariskt', 'Lätt'],
    ing: [['Fetaost', '200 g', 1], ['Körsbärstomater', '400 g', 0], ['Pasta', '300 g', 3], ['Vitlök', '2 klyftor', 0], ['Olivolja', '', 3]],
    steps: ['Lägg fetaost och tomater i en form, ringla över olja. Baka 25 min på 200°C.', 'Koka pastan under tiden.', 'Mosa ihop fetan och tomaterna till en sås och blanda med pastan.'] },
  { id: 'r12', title: 'Överrumplande overnight oats', emoji: '🥣', time: '5 min', cost: 8, tags: ['Vegetariskt', 'Frukost', 'Snabb', 'Billig'],
    ing: [['Havregryn', '1 dl', 3], ['Mjölk/havredryck', '1.5 dl', 1], ['Yoghurt', '1 dl', 1], ['Bär (fryst)', '1 dl', 4], ['Honung', '1 tsk', 3]],
    steps: ['Blanda alla ingredienser i en burk kvällen innan.', 'Ställ i kylen över natten.', 'Toppa med bär eller nötter på morgonen.'] },
  { id: 'r13', title: 'Kycklingwraps', emoji: '🌯', time: '20 min', cost: 21, tags: ['Kyckling', 'Snabb'],
    ing: [['Kycklingfilé', '300 g', 2], ['Tortillabröd', '4 st', 5], ['Gurka', '1/2 st', 0], ['Sallad', '1 påse', 0], ['Turkisk yoghurt', '1 dl', 1]],
    steps: ['Stek kycklingen i strimlor med krydda.', 'Fyll tortillorna med kyckling, sallad, gurka och yoghurt.', 'Rulla ihop och slå in i folie för matlådan.'] },
  { id: 'r14', title: 'Potatis- och purjolökssoppa', emoji: '🥔', time: '30 min', cost: 9, tags: ['Vegetariskt', 'Frysvänlig', 'Billig'],
    ing: [['Potatis', '600 g', 0], ['Purjolök', '2 st', 0], ['Grönsaksbuljong', '1 tärning', 3], ['Mjölk/grädde', '1 dl', 1], ['Bröd till', '', 5]],
    steps: ['Fräs purjolök, tillsätt potatis i bitar och buljong + 7 dl vatten.', 'Koka 20 min, mixa slätt.', 'Rör ner mjölk/grädde. Smaka av.'] },
  { id: 'r15', title: 'Ugnsbakad lax med potatis', emoji: '🐟', time: '35 min', cost: 32, tags: ['Fisk', 'Lätt'],
    ing: [['Laxfilé (fryst)', '400 g', 4], ['Potatis', '600 g', 0], ['Broccoli', '1 st', 0], ['Citron', '1 st', 0], ['Olivolja & dill', '', 3]],
    steps: ['Sätt ugnen på 200°C. Skär potatisen i klyftor och baka 15 min.', 'Lägg lax och broccoli på plåten, ringla över olja och citron.', 'Baka 15–20 min till.'] },
  { id: 'r16', title: 'Vegetarisk spenat- och ricottalasagne', emoji: '🥬', time: '55 min', cost: 17, tags: ['Vegetariskt', 'Frysvänlig'],
    ing: [['Lasagneplattor', '9 st', 3], ['Spenat (fryst)', '300 g', 4], ['Ricotta/keso', '400 g', 1], ['Krossade tomater', '2 burkar', 3], ['Riven ost', '2 dl', 1]],
    steps: ['Blanda spenat med ricotta/keso. Smaka av med salt och peppar.', 'Varva tomatsås, plattor och spenatröra i en form. Toppa med ost.', 'Baka 35–40 min på 200°C. Skär i rutor och frys in.'] },
  { id: 'r17', title: 'Shakshuka', emoji: '🍳', time: '25 min', cost: 12, tags: ['Vegetariskt', 'Snabb', 'Billig'],
    ing: [['Ägg', '4 st', 1], ['Krossade tomater', '1 burk', 3], ['Paprika', '1 st', 0], ['Gul lök', '1 st', 0], ['Spiskummin & paprikapulver', '1 tsk vardera', 3], ['Bröd', '4 skivor', 5]],
    steps: ['Fräs lök och paprika med kryddorna.', 'Tillsätt tomater och sjud 10 min.', 'Gör små gropar, knäck ner äggen och låt stelna under lock. Servera med bröd.'] },
  { id: 'r18', title: 'Sötpotatis- och linssoppa', emoji: '🍠', time: '30 min', cost: 11, tags: ['Vegan', 'Frysvänlig', 'Billig'],
    ing: [['Sötpotatis', '2 st', 0], ['Röda linser', '2 dl', 3], ['Gul lök', '1 st', 0], ['Grönsaksbuljong', '1 tärning', 3], ['Ingefära & curry', '1 tsk vardera', 3]],
    steps: ['Fräs lök med kryddor. Tillsätt sötpotatis i bitar, linser, buljong och 8 dl vatten.', 'Koka 20 min och mixa slätt.', 'Toppa med yoghurt eller kokosmjölk.'] },
  { id: 'r19', title: 'Kycklingcurry med ris', emoji: '🍛', time: '30 min', cost: 23, tags: ['Kyckling', 'Frysvänlig'],
    ing: [['Kycklingfilé', '400 g', 2], ['Kokosmjölk', '1 burk', 3], ['Currypasta', '2 msk', 3], ['Frysta grönsaker', '300 g', 4], ['Ris', '3 dl', 3]],
    steps: ['Stek kycklingen i bitar och rör ner currypastan.', 'Häll i kokosmjölk och grönsaker, sjud 10–15 min.', 'Servera med ris.'] },
  { id: 'r20', title: 'Tacoskål med nötfärs', emoji: '🥗', time: '25 min', cost: 20, tags: ['Nöt', 'Snabb'],
    ing: [['Nötfärs', '400 g', 2], ['Tacokrydda', '1 påse', 3], ['Ris', '3 dl', 3], ['Majs', '1 burk', 3], ['Gurka & tomat', '', 0], ['Riven ost', '1 dl', 1]],
    steps: ['Stek färsen och rör ner tacokryddan med lite vatten.', 'Koka riset.', 'Lägg ris, färs, majs och grönsaker i matlådor. Toppa med ost.'] },
  { id: 'r21', title: 'Bönburgare', emoji: '🍔', time: '30 min', cost: 10, tags: ['Vegetariskt', 'Frysvänlig', 'Billig'],
    ing: [['Svarta bönor', '1 burk', 3], ['Havregryn', '1.5 dl', 3], ['Ägg', '1 st', 1], ['Gul lök', '1/2 st', 0], ['Hamburgerbröd', '4 st', 5]],
    steps: ['Mosa bönorna grovt och blanda med havregryn, ägg, hackad lök och krydda.', 'Forma 4 biffar och stek 3–4 min per sida.', 'Servera i bröd. Biffarna går bra att frysa.'] },
  { id: 'r22', title: 'Pasta med pesto & kyckling', emoji: '🌿', time: '20 min', cost: 21, tags: ['Kyckling', 'Snabb'],
    ing: [['Pasta', '300 g', 3], ['Kycklingfilé', '300 g', 2], ['Pesto', '1 burk', 3], ['Körsbärstomater', '200 g', 0]],
    steps: ['Koka pastan.', 'Stek kycklingen i bitar och tomaterna i någon minut.', 'Blanda allt med pestot.'] },
  { id: 'r23', title: 'Grekisk pastasallad', emoji: '🥒', time: '20 min', cost: 15, tags: ['Vegetariskt', 'Lätt', 'Snabb'],
    ing: [['Pasta', '300 g', 3], ['Fetaost', '150 g', 1], ['Gurka', '1/2 st', 0], ['Tomat', '3 st', 0], ['Oliver', '1 dl', 3], ['Olivolja & oregano', '', 3]],
    steps: ['Koka pastan och låt svalna.', 'Tärna gurka, tomat och feta.', 'Blanda allt med olja och oregano. Håller sig bra i kylen 3 dagar.'] },
  { id: 'r24', title: 'Köttbullar med potatismos', emoji: '🧆', time: '45 min', cost: 22, tags: ['Nöt', 'Frysvänlig'],
    ing: [['Nötfärs', '500 g', 2], ['Ägg', '1 st', 1], ['Ströbröd', '1 dl', 3], ['Mjölk', '1 dl', 1], ['Potatis', '800 g', 0], ['Lingonsylt', '', 3]],
    steps: ['Blanda färs, ägg, ströbröd och mjölk. Forma bollar.', 'Stek i panna eller baka 15 min på 225°C.', 'Koka och mosa potatisen med lite mjölk. Frys in extra köttbullar.'] },
  { id: 'r25', title: 'Banan- och havrepannkakor', emoji: '🥞', time: '15 min', cost: 6, tags: ['Vegetariskt', 'Frukost', 'Snabb', 'Billig'],
    ing: [['Bananer', '2 st', 0], ['Havregryn', '2 dl', 3], ['Ägg', '2 st', 1], ['Mjölk', '1 dl', 1]],
    steps: ['Mixa alla ingredienser slätt.', 'Stek små pannkakor i smör.', 'Servera med bär. Går att frysa och värma i brödrosten.'] },
  { id: 'r26', title: 'Nudlar med jordnötssås', emoji: '🍜', time: '20 min', cost: 13, tags: ['Vegan', 'Snabb', 'Billig'],
    ing: [['Nudlar', '250 g', 3], ['Jordnötssmör', '3 msk', 3], ['Sojasås', '3 msk', 3], ['Frysta wokgrönsaker', '300 g', 4], ['Lime', '1 st', 0]],
    steps: ['Koka nudlarna och stek grönsakerna.', 'Rör ihop jordnötssmör, sojasås, limesaft och lite varmt vatten till en sås.', 'Blanda allt. Bra både varmt och kallt.'] },
  { id: 'r27', title: 'Grönsakspaj med ost', emoji: '🥧', time: '50 min', cost: 14, tags: ['Vegetariskt', 'Frysvänlig'],
    ing: [['Pajdeg', '1 st', 4], ['Ägg', '3 st', 1], ['Matlagningsgrädde', '2 dl', 1], ['Broccoli', '1 st', 0], ['Riven ost', '2 dl', 1]],
    steps: ['Förgrädda pajskalet 10 min på 200°C.', 'Fyll med broccoli, vispa ihop ägg och grädde och häll över. Toppa med ost.', 'Baka 30 min. Skär i bitar till matlådor.'] },
  { id: 'r28', title: 'Rotfruktssoppa med röda linser', emoji: '🥕', time: '35 min', cost: 9, tags: ['Vegan', 'Frysvänlig', 'Billig'],
    ing: [['Morötter', '4 st', 0], ['Potatis', '2 st', 0], ['Röda linser', '1.5 dl', 3], ['Grönsaksbuljong', '1 tärning', 3], ['Gul lök', '1 st', 0]],
    steps: ['Fräs lök och tillsätt skurna rotfrukter, linser, buljong och vatten.', 'Koka 25 min och mixa slätt.', 'Servera med bröd.'] },
  { id: 'r29', title: 'Halloumi- och grönsaksfat från ugnen', emoji: '🧀', time: '35 min', cost: 25, tags: ['Vegetariskt', 'Lätt'],
    ing: [['Halloumi', '250 g', 1], ['Zucchini', '1 st', 0], ['Paprika', '2 st', 0], ['Potatis', '500 g', 0], ['Olivolja', '', 3]],
    steps: ['Skär allt i bitar och blanda med olja och krydda.', 'Baka 25 min på 200°C, lägg på halloumin sista 10 minuterna.', 'Gott med tzatziki.'] },
  { id: 'r30', title: 'Äggfylld tortilla till frukost', emoji: '🌯', time: '10 min', cost: 8, tags: ['Vegetariskt', 'Frukost', 'Snabb', 'Billig'],
    ing: [['Ägg', '3 st', 1], ['Tortillabröd', '2 st', 5], ['Spenat (fryst)', '100 g', 4], ['Riven ost', '1 dl', 1]],
    steps: ['Rör ihop ägg med spenat i en panna.', 'Fyll tortillan med äggröran och ost.', 'Rulla ihop. Kan göras i förväg och värmas i micro.'] },
  // ---- Receptidéer från nätet (omskrivna i egna ord, med länk till källan) ----
  { id: 'r31', title: 'Kyckling- och linsgryta med ingefära', emoji: '🍲', time: '45 min', cost: 30, tags: ['Kyckling', 'Frysvänlig', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/recept/kyckling-och-linsgryta-med-ingefara-och-kardemumma-720796' },
    ing: [['Gul lök', '2 st', 0], ['Vitlök', '2 klyftor', 0], ['Färsk chili', '1 st', 0], ['Färsk ingefära', '2 msk riven', 0], ['Kycklingfilé', '600 g', 2], ['Spiskummin', '2 tsk', 3], ['Gurkmeja', '1 tsk', 3], ['Mald koriander', '2 tsk', 3], ['Mald kardemumma', '1/2 tsk', 3], ['Röda linser', '2 dl', 3], ['Krossade tomater', '400 g', 3], ['Kycklingbuljong', '4 dl', 3], ['Matyoghurt', '2 dl', 1], ['Naanbröd', '260 g', 5]],
    steps: ['Bryn kycklingen i olja i en gryta och lägg åt sidan.', 'Fräs lök, vitlök, chili och ingefära mjuka. Rör ner kryddorna och fräs en minut.', 'Tillsätt linser, tomater och buljong, lägg tillbaka kycklingen och sjud ca 20 min tills den är genomstekt.', 'Lyft upp kycklingen, rör ner yoghurten och värm utan att koka hårt. Servera med naan eller ris.'] },
  { id: 'r32', title: 'Krämig sweet chilikyckling i ugn', emoji: '🌶️', time: '45 min', cost: 35, tags: ['Kyckling', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Kycklingfilé', '500 g', 2], ['Vitkål', '1/4 st', 0], ['Mjölk', '1 dl', 1], ['Crème fraiche', '2 dl', 1], ['Sweet chilisås', '1 dl', 3], ['Ris', '3 dl', 3]],
    steps: ['Sätt ugnen på 200°C. Strimla kålen och lägg i en form tillsammans med kycklingen.', 'Rör ihop mjölk, crème fraiche och sweet chilisås och häll över.', 'Baka ca 30 min tills kycklingen är genomstekt. Servera med ris.'] },
  { id: 'r33', title: 'Tomatsoppa med pasta och vitlöksbröd', emoji: '🍅', time: '25 min', cost: 20, tags: ['Vegetariskt', 'Frysvänlig', 'Billig', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Krossade tomater', '2 burkar', 3], ['Gul lök', '1 st', 0], ['Vitlök', '3 klyftor', 0], ['Grönsaksbuljong', '1 tärning', 3], ['Pasta (små former)', '2 dl', 3], ['Bröd', '4 skivor', 5], ['Smör', '1 msk', 1]],
    steps: ['Fräs lök och hälften av vitlöken. Tillsätt tomater, buljong och 5 dl vatten och sjud 10 min. Mixa om du vill ha den len.', 'Koka pastan i soppan eller separat.', 'Rosta brödet med smör och resten av vitlöken. Packa soppan och brödet separat i matlådan.'] },
  { id: 'r34', title: 'Vegopastagratäng på okokt pasta', emoji: '🧀', time: '50 min', cost: 20, tags: ['Vegetariskt', 'Frysvänlig', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Pasta', '300 g', 3], ['Krossade tomater', '1 burk', 3], ['Vita bönor', '1 burk', 3], ['Gröna bönor (frysta)', '200 g', 4], ['Mozzarella', '125 g', 1], ['Grönsaksbuljong', '1 tärning', 3]],
    steps: ['Sätt ugnen på 200°C. Blanda okokt pasta, tomater, bönor och buljong löst i 4 dl vatten i en form.', 'Täck med folie och baka 25 min.', 'Ta av folien, strö över mozzarella och grädda 10 min till.'] },
  { id: 'r35', title: 'Snabb chili con carne', emoji: '🥘', time: '30 min', cost: 25, tags: ['Nöt', 'Frysvänlig', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Nötfärs', '400 g', 2], ['Gul lök', '1 st', 0], ['Kidneybönor', '1 burk', 3], ['Krossade tomater', '1 burk', 3], ['Majs', '1/2 burk', 3], ['Chilipulver & spiskummin', '1 msk vardera', 3], ['Ris', '3 dl', 3]],
    steps: ['Stek färs och lök. Rör ner kryddorna.', 'Tillsätt bönor, tomater och majs. Sjud 15–20 min.', 'Servera med ris. Går att frysa i portioner.'] },
  { id: 'r36', title: 'Snabb thaigryta med nudlar', emoji: '🍜', time: '20 min', cost: 25, tags: ['Kyckling', 'Snabb', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Kycklingfilé', '300 g', 2], ['Kokosmjölk', '1 burk', 3], ['Röd currypasta', '2 msk', 3], ['Frysta wokgrönsaker', '300 g', 4], ['Nudlar', '200 g', 3]],
    steps: ['Stek kycklingbitarna och rör ner currypastan.', 'Häll i kokosmjölk och grönsaker och sjud 8–10 min.', 'Koka nudlarna lite för kort och blanda i. Då blir de inte sega i matlådan.'] },
  { id: 'r37', title: 'Tortellini i krämig ostsås med broccoli', emoji: '🥦', time: '20 min', cost: 35, tags: ['Vegetariskt', 'Snabb', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Färsk ostfylld tortellini', '500 g', 1], ['Broccoli', '1 st', 0], ['Matlagningsgrädde', '2 dl', 1], ['Riven ost', '1.5 dl', 1], ['Vitlök', '1 klyfta', 0]],
    steps: ['Koka tortellinin (välj ost- eller spenatfyllning, inte skinka) och lägg i broccolibuketter sista 2 minuterna.', 'Värm grädde, vitlök och ost till en slät sås.', 'Blanda allt och smaka av med peppar.'] },
  { id: 'r38', title: 'Butter daal med lime', emoji: '🍛', time: '35 min', cost: 12, tags: ['Vegetariskt', 'Frysvänlig', 'Billig', 'Från nätet'],
    src: { name: 'Köket.se', url: 'https://www.koket.se/8-klimatsmarta-matlador-att-lagga-pa-minnet-' },
    ing: [['Röda linser', '3 dl', 3], ['Krossade tomater', '1 burk', 3], ['Gul lök', '1 st', 0], ['Vitlök', '2 klyftor', 0], ['Färsk ingefära', '1 msk', 0], ['Garam masala', '1 msk', 3], ['Smör', '2 msk', 1], ['Lime', '1 st', 0], ['Ris', '3 dl', 3]],
    steps: ['Fräs lök, vitlök och ingefära i smör med garam masala.', 'Tillsätt linser, tomater och 6 dl vatten. Koka 20 min tills det är en tjock gryta.', 'Pressa över lime och servera med ris.'] },
  { id: 'r39', title: 'Rödbets- och morotsbiffar', emoji: '🥕', time: '40 min', cost: 15, tags: ['Vegetariskt', 'Frysvänlig', 'Från nätet'],
    src: { name: 'Köket.se', url: 'https://www.koket.se/8-klimatsmarta-matlador-att-lagga-pa-minnet-' },
    ing: [['Kokta rödbetor', '250 g', 0], ['Morötter', '2 st', 0], ['Havregryn', '2 dl', 3], ['Ägg', '1 st', 1], ['Gul lök', '1/2 st', 0], ['Potatis', '600 g', 0], ['Yoghurt', '1 dl', 1]],
    steps: ['Riv rödbetor, morötter och lök grovt och blanda med havregryn och ägg.', 'Forma biffar och stek eller baka på plåt 15–20 min på 200°C.', 'Rosta potatis i ugnen samtidigt och servera med yoghurtsås.'] },
  { id: 'r40', title: 'Svampstroganoff med ris', emoji: '🍄', time: '25 min', cost: 16, tags: ['Vegetariskt', 'Frysvänlig', 'Från nätet'],
    src: { name: 'Köket.se', url: 'https://www.koket.se/8-klimatsmarta-matlador-att-lagga-pa-minnet-' },
    ing: [['Champinjoner', '500 g', 0], ['Gul lök', '1 st', 0], ['Paprikapulver', '1 msk', 3], ['Tomatpuré', '1 msk', 3], ['Matlagningsgrädde/havregrädde', '2 dl', 1], ['Sojasås', '1 msk', 3], ['Ris', '3 dl', 3]],
    steps: ['Stek svampen hårt i omgångar tills den fått färg.', 'Fräs lök, paprikapulver och tomatpuré. Lägg tillbaka svampen.', 'Häll i grädde och soja, sjud 5 min. Servera med ris.'] },
  { id: 'r41', title: 'Grönkålspasta med parmesan', emoji: '🥬', time: '20 min', cost: 18, tags: ['Vegetariskt', 'Snabb', 'Från nätet'],
    src: { name: 'Köket.se', url: 'https://www.koket.se/8-klimatsmarta-matlador-att-lagga-pa-minnet-' },
    ing: [['Pasta', '300 g', 3], ['Grönkål (fryst)', '200 g', 4], ['Matlagningsgrädde', '2 dl', 1], ['Parmesan', '1 dl', 1], ['Vitlök', '2 klyftor', 0]],
    steps: ['Koka pastan.', 'Fräs vitlök och grönkål, häll i grädden och sjud 5 min.', 'Vänd ner pasta och parmesan.'] },
  { id: 'r42', title: 'Enkel moussaka med nötfärs', emoji: '🍆', time: '60 min', cost: 35, tags: ['Nöt', 'Frysvänlig', 'Från nätet'],
    src: { name: 'ICA.se', url: 'https://www.ica.se/artikel/billiga-matlador' },
    ing: [['Nötfärs', '400 g', 2], ['Aubergine', '1 st', 0], ['Krossade tomater', '1 burk', 3], ['Potatis', '600 g', 0], ['Matlagningsgrädde', '2 dl', 1], ['Riven ost', '1.5 dl', 1]],
    steps: ['Stek färsen, tillsätt tomater och sjud 10 min.', 'Skiva potatis och aubergine tunt och förvälla potatisen 5 min.', 'Varva potatis, auberginer och köttsås i en form, häll över grädden och strö ost på. Baka 35 min på 200°C.'] }

];

const FOOD_LIST_CATS = ['🥦 Frukt & grönt', '🥛 Mejeri', '🍗 Kött & fisk', '🍝 Skafferi', '🧊 Frysen', '🍞 Bröd', '🍫 Övrigt'];
const HOME_LIST_CATS = ['🧼 Städ', '🛁 Badrum', '🍽️ Kök', '🧺 Tvätt', '💡 Övrigt'];

const QUICK_FOOD = [['Ägg', 1], ['Mjölk', 1], ['Pasta', 3], ['Ris', 3], ['Havregryn', 3], ['Bananer', 0], ['Gurka', 0], ['Kycklingfilé', 2], ['Bröd', 5], ['Fryst spenat', 4]];
const QUICK_HOME = [['Toalettpapper', 1], ['Diskmedel', 2], ['Tvättmedel', 3], ['Hushållspapper', 2], ['Sopsäckar', 4], ['Allrengöring', 0], ['Glödlampa', 4]];
// Ungefärliga priser (kr, ICA-nivå) för kostnadsuppskattning av inköpslistor. Kan uppdateras från natmat.se (Inställningar).
// [namnmönster, pris per enhet, enhet ('kg' | 'l' | 'st'), storlek på en förpackning i den enheten, sökord på natmat.se]
const PRICES = {
  food: [
    [/kokosmjölk|kokosgrädde/, 20, 'st', 1, 'kokosmjölk'],
    [/havre(mjölk|dryck)|sojadryck|mandeldryck/, 22, 'l', 1, 'havredryck'],
    [/fryst|frysta/, 40, 'kg', 0.5, 'frysta grönsaker'],
    [/(?<!på)ägg/, 3.3, 'st', 12, 'ägg'],
    [/grädde|creme fraiche|crème fraîche/, 45, 'l', 0.25, 'matlagningsgrädde'],
    [/mjölk/, 15, 'l', 1, 'mjölk'],
    [/yoghurt|filmjölk|\bfil\b/, 25, 'l', 1, 'filmjölk'],
    [/kvarg|skyr|keso|cottage/, 45, 'kg', 0.5, 'kvarg'],
    [/smör/, 100, 'kg', 0.5, 'smör'],
    [/margarin|bregott/, 60, 'kg', 0.5, 'margarin'],
    [/fetaost|ädelost|\bost\b|cheddar|mozzarella|parmesan|halloumi|feta/, 110, 'kg', 0.4, 'riven ost'],
    [/kyckling/, 120, 'kg', 0.7, 'kycklingfilé'],
    [/färs/, 110, 'kg', 0.5, 'nötfärs'],
    [/lax|torsk|sej|fisk/, 180, 'kg', 0.4, 'laxfilé'],
    [/tonfisk/, 20, 'st', 1, 'tonfisk'],
    [/pasta|spaghetti|makaroner|penne|fusilli|tagliatelle/, 28, 'kg', 0.5, 'pasta'],
    [/\bris\b|basmati|jasmin/, 30, 'kg', 1, 'basmatiris'],
    [/havregryn/, 20, 'kg', 1, 'havregryn'],
    [/müsli|flingor|cornflakes|granola/, 50, 'kg', 0.75, 'müsli'],
    [/mjöl/, 15, 'kg', 2, 'vetemjöl'],
    [/socker/, 18, 'kg', 1, 'strösocker'],
    [/krossade|passata|hackade tomater|tomatpuré/, 12, 'st', 1, 'krossade tomater'],
    [/bönor|kikärt|linser|majs/, 14, 'st', 1, 'kidneybönor'],
    [/bröd|limpa|tortilla|pita|naan|fralla/, 30, 'st', 1, 'bröd'],
    [/vitlök/, 8, 'st', 1, 'vitlök'],
    [/lök/, 20, 'kg', 0.5, 'gul lök'],
    [/tomat/, 40, 'kg', 0.5, 'tomater'],
    [/gurka/, 15, 'st', 1, 'gurka'],
    [/banan/, 3.5, 'st', 5, 'bananer'],
    [/äpple|äpplen|päron/, 5, 'st', 4, 'äpplen'],
    [/apelsin|citron|lime|clementin|mandarin/, 6, 'st', 1, 'apelsin'],
    [/potatis/, 18, 'kg', 2, 'potatis'],
    [/morot|morötter/, 15, 'kg', 1, 'morötter'],
    [/paprika/, 14, 'st', 1, 'paprika'],
    [/broccoli|blomkål|zucchini|squash|spenat/, 25, 'st', 1, 'broccoli'],
    [/aubergine|sallad|avokado/, 18, 'st', 1, 'aubergine'],
    [/svamp|champinjon/, 80, 'kg', 0.25, 'champinjoner'],
    [/ingefära/, 80, 'kg', 0.1, 'ingefära'],
    [/kaffe/, 150, 'kg', 0.45, 'bryggkaffe'],
    [/olja|olivolja/, 60, 'l', 0.5, 'rapsolja'],
    [/juice|läsk|dricka|vatten/, 20, 'l', 1.5, 'apelsinjuice'],
    [/nötter|mandel|cashew|valnöt/, 150, 'kg', 0.2, 'mandel'],
    [/choklad|godis/, 25, 'st', 1, 'mjölkchoklad'],
    [/chips|glass/, 35, 'st', 1, 'chips'],
    [/tofu|hummus/, 28, 'st', 1, 'tofu'],
    [/buljong|salt|peppar|krydd|kanel|kummin|gurkmeja|paprikapulver|\bte\b|honung|sylt/, 25, 'st', 1, 'buljong']
  ],
  home: [
    [/toalettpapper|wc-papper/, 70, 'st', 1, 'toalettpapper'],
    [/hushållspapper|kökspapper/, 45, 'st', 1, 'hushållspapper'],
    [/diskmaskin|maskindisk/, 80, 'st', 1, 'diskmaskinstabletter'],
    [/diskmedel/, 35, 'st', 1, 'diskmedel'],
    [/sköljmedel/, 35, 'st', 1, 'sköljmedel'],
    [/tvättmedel/, 70, 'st', 1, 'tvättmedel'],
    [/sopsäck|soppåse|påsar/, 35, 'st', 1, 'soppåsar'],
    [/wc|toalettrengöring/, 30, 'st', 1, 'toalettrengöring'],
    [/allrengöring|rengöring|städ|spray/, 35, 'st', 1, 'allrengöring'],
    [/disktrasa|disksvamp|svamp|trasa/, 25, 'st', 1, 'disktrasa'],
    [/glödlampa|lampa|led/, 40, 'st', 1, 'glödlampa'],
    [/batteri/, 60, 'st', 1, 'batteri'],
    [/tandkräm|tandborste/, 32, 'st', 1, 'tandkräm'],
    [/tvål|duschkräm|schampo|balsam|deodorant/, 35, 'st', 1, 'tvål'],
    [/bindor|tampong|mensskydd/, 45, 'st', 1, 'bindor'],
    [/plåster/, 40, 'st', 1, 'plåster']
  ]
};
// Postnummer som natmat.se använder för butikspriser (ICA Kvantum Teleborg, Växjö)
const PRICE_POSTCODE = '35222';
// Gissat pris (kr) för varor som inte känns igen, per avdelning
const PRICE_FALLBACK = { food: [25, 25, 70, 25, 30, 30, 30], home: [40, 40, 40, 50, 40] };

// Ord som tyder på fläsk/skaldjur – varnar vid egna recept
const FORBIDDEN = /fläsk|bacon|skinka|korv|chorizo|prosciutto|salami|pancetta|sidfläsk|karré|revben|räk|skaldjur|mussl|krabb|hummer|kräft|scampi|ostron|bläckfisk|surimi|kokt skink/i;

const THEMES = {
  pink:      { name: 'Rosa (standard)', emoji: ['🌸', '💖', '✨', '🎀', '🩷'], title: 'Hej, du fixar det här!', sub: 'Ett steg i taget – du behöver inte göra allt idag.', brand: '💖' },
  spring:    { name: 'Vår',        emoji: ['🌷', '🌸', '🦋', '🌱'], title: 'Ny vår, nya krafter 🌷', sub: 'Solen kommer – ta en promenad mellan passen.', brand: '🌷' },
  summer:    { name: 'Sommar',     emoji: ['☀️', '🌺', '🍓', '🦋', '🍉'], title: 'Sommarvibes ☀️', sub: 'Plugga smart och njut av ljuset.', brand: '🍓' },
  autumn:    { name: 'Höst',       emoji: ['🍂', '🍁', '🍄', '🌰'], title: 'Mysig höst 🍂', sub: 'Tänd ljus, ta en te och kör ett pomodoro.', brand: '🍁' },
  winter:    { name: 'Vinter',     emoji: ['❄️', '⛄', '✨', '🧣'], title: 'Vintermys ❄️', sub: 'Filt, te och fokus – du klarar det.', brand: '❄️' },
  halloween: { name: 'Halloween',  emoji: ['🎃', '👻', '🦇', '🕸️', '🍬'], title: 'Glad Halloween! 🎃', sub: 'Skräckfilm efter att du pluggat klart 👻', brand: '🎃' },
  christmas: { name: 'Jul',        emoji: ['🎄', '❄️', '⭐', '🎁', '🧦'], title: 'God jul! 🎄', sub: 'Vila, pepparkakor och lite planering inför nya året.', brand: '🎄' },
  easter:    { name: 'Påsk',       emoji: ['🐣', '🐰', '🥚', '🌷'], title: 'Glad påsk! 🐣', sub: 'Pynta med fjädrar och kolla att tentaplanen sitter.', brand: '🐣' }
};

const TIPS = [
  ['⏱️', 'Pomodoro', '25 min fokus, 5 min paus. Efter 4 rundor tar du en längre paus (15 min). Telefonen i ett annat rum!', 'Fokus'],
  ['🧠', 'Aktiv återkallning', 'Stäng boken och försök skriva ner allt du minns. Det är mycket effektivare än att läsa om.', 'Minne'],
  ['📆', 'Spaced repetition', 'Repetera efter 1 dag, 3 dagar, 1 vecka, 2 veckor. Lägg in det som återkommande händelser i kalendern.', 'Minne'],
  ['👩‍🏫', 'Feynman-tekniken', 'Förklara ämnet som om du lärde ut det till en 10-åring. Där det blir svårt – där ska du plugga mer.', 'Minne'],
  ['🎯', 'Max 3 saker per dag', 'Välj de 3 viktigaste sakerna i morgon redan ikväll. Resten är bonus.', 'Struktur'],
  ['🐸', 'Ät grodan först', 'Börja med den jobbigaste uppgiften när du har mest energi. Resten av dagen blir lättare.', 'Motivation'],
  ['⏳', '2-minutersregeln', 'Tar det mindre än 2 minuter? Gör det direkt. Annars: lägg in det i att göra-listan.', 'Struktur'],
  ['🎧', 'Ljud som hjälper', 'Instrumental musik, lo-fi eller brus. Text i låtar stjäl uppmärksamhet.', 'Fokus'],
  ['🍎', 'Mat & vatten', 'Förbered matlådor på söndagen så slipper du tänka på mat när hjärnan är trött. Ha vatten på bordet.', 'Energi'],
  ['😴', 'Sömn är plugg', 'Hjärnan sparar det du lärt dig under sömnen. Nattpluggning ger sämre resultat än 7–8 timmars sömn.', 'Energi'],
  ['🎁', 'Belöna dig', 'Bestäm en belöning före passet: fika, ett avsnitt, en promenad. Hjärnan älskar förväntan.', 'Motivation'],
  ['👭', 'Plugga ihop', 'Gör en studiegrupp eller sitt tillsammans i tysthet. Att ha någon bredvid gör att du håller fokus.', 'Motivation'],
  ['🗺️', 'Planera baklänges', 'Börja vid tentadatumet och räkna bakåt: vilka kapitel per vecka? Lägg in i kalendern.', 'Struktur'],
  ['📵', 'Lägg undan mobilen', 'Låt den ligga i en annan del av rummet. Bara att den syns sänker koncentrationen.', 'Fokus'],
  ['✍️', 'Skriv ner huvudet', 'Snurrar tankarna? Gå till Tankar-fliken, skriv av allt och sortera efteråt. Hjärnan vilar när det är nedskrivet.', 'Struktur'],
  ['🌿', 'Rörelsepauser', 'Stretcha, gå en runda eller dansa en låt mellan pomodoros. Du får mer energi än av mobilen.', 'Energi']
];

const PEP = [
  'Du behöver inte vara perfekt – du behöver bara börja. 💪',
  'Små steg varje dag slår stora steg ibland. 🌸',
  'Du har klarat svåra saker förut. Det här fixar du också. 💖',
  'En pomodoro räcker för att komma igång. Bara 25 minuter! ⏱️',
  'Framtida du kommer tacka dig för det här passet. ✨',
  'Vila är en del av planen, inte ett avbrott från den. 🛁',
  'Done is better than perfect. ✅',
  'Du är på universitetet för att du är kapabel. 🎓',
  'Dålig dag? Gör bara en sak. Det räknas. 🌷'
];

/* ====== Hjälpdata för receptsökning på nätet (TheMealDB) ====== */

// Svensk filterknapp -> kategori hos TheMealDB
const TAG_TO_API = { Frukost: 'Breakfast', Fisk: 'Seafood', Kyckling: 'Chicken', Vegetariskt: 'Vegetarian', Vegan: 'Vegan', Nöt: 'Beef', Pasta: 'Pasta', Lamm: 'Lamb' };
const API_CAT_SV = { Breakfast: 'Frukost', Seafood: 'Fisk', Chicken: 'Kyckling', Vegetarian: 'Vegetariskt', Vegan: 'Vegan', Beef: 'Nöt', Pasta: 'Pasta', Lamb: 'Lamm', Side: 'Tillbehör', Starter: 'Förrätt', Dessert: 'Efterrätt', Miscellaneous: 'Övrigt', Goat: 'Get' };

// Sökord som är hela kategorier
const SV_CAT = { fisk: 'Seafood', kyckling: 'Chicken', nötkött: 'Beef', biff: 'Beef', nötfärs: 'Beef', lamm: 'Lamb', frukost: 'Breakfast', pasta: 'Pasta', vegetariskt: 'Vegetarian', vegetarisk: 'Vegetarian', vego: 'Vegetarian', vegan: 'Vegan', veganskt: 'Vegan', efterrätt: 'Dessert', dessert: 'Dessert' };

// Svenska sökord -> engelska (receptdatabasen är på engelska)
const SV_EN = {
  fisk: 'fish', lax: 'salmon', torsk: 'cod', tonfisk: 'tuna', sej: 'pollock', makrill: 'mackerel', sill: 'herring', kyckling: 'chicken', kalkon: 'turkey', nötfärs: 'beef mince', färs: 'mince',
  biff: 'beef', nötkött: 'beef', lamm: 'lamb', ägg: 'egg', ost: 'cheese', mjölk: 'milk', smör: 'butter', grädde: 'cream', yoghurt: 'yogurt', potatis: 'potato', sötpotatis: 'sweet potato',
  tomat: 'tomato', tomater: 'tomato', lök: 'onion', vitlök: 'garlic', morot: 'carrot', morötter: 'carrot', paprika: 'pepper', svamp: 'mushroom', champinjoner: 'mushroom', spenat: 'spinach',
  broccoli: 'broccoli', kål: 'cabbage', ris: 'rice', pasta: 'pasta', nudlar: 'noodle', bröd: 'bread', linser: 'lentil', linsgryta: 'lentil', bönor: 'bean', kikärtor: 'chickpea', soppa: 'soup',
  gryta: 'stew', pannkaka: 'pancake', pannkakor: 'pancake', paj: 'pie', sallad: 'salad', curry: 'curry', tofu: 'tofu', havregryn: 'oat', gröt: 'porridge', citron: 'lemon', banan: 'banana',
  äpple: 'apple', majs: 'corn', pumpa: 'pumpkin', kokosmjölk: 'coconut', jordnötter: 'peanut', pizza: 'pizza', burgare: 'burger', hamburgare: 'burger', tacos: 'taco', omelett: 'omelette',
  lasagne: 'lasagne', köttbullar: 'meatball', frukost: 'breakfast', vegetariskt: 'vegetarian', vegetarisk: 'vegetarian', vegansk: 'vegan', veganskt: 'vegan'
};

// Fläsk & skaldjur på engelska – recept med dessa ord visas aldrig från nätet
const FORBIDDEN_EN = /\b(pork|bacon|ham|gammon|pancetta|prosciutto|jam[oó]n|chorizo|sausages?|salami|pepperoni|lard|black pudding|spare ?ribs?|ribs|hock|trotters?|mortadella|guanciale|speck|kielbasa|bratwurst|hot ?dogs?|pigs?|prawns?|shrimps?|crab|crabs|crabmeat|lobster|mussels?|clams?|oysters?|squid|calamari|scallops?|crayfish|langoustines?|cockles|whelks|octopus|seafood|shellfish|scampi|surimi)\b/i;

/* ====== Typsnitt (väljs under Inställningar) ======
   [familj, typ, flera vikter?]  – typ styr reservtypsnitt. Google Fonts laddas först när de väljs. */
const FONT_GROUPS = [
  ['Mjuka & rundade', [['Quicksand', 'sans', 1], ['Nunito', 'sans', 1], ['Fredoka', 'sans', 1], ['Baloo 2', 'sans', 1], ['Comfortaa', 'sans', 1], ['Varela Round', 'sans', 0], ['Mulish', 'sans', 1], ['Poppins', 'sans', 1]]],
  ['Rena & moderna', [['Montserrat', 'sans', 1], ['Raleway', 'sans', 1], ['Lato', 'sans', 1], ['Open Sans', 'sans', 1], ['Roboto', 'sans', 1], ['Inter', 'sans', 1], ['Work Sans', 'sans', 1], ['Josefin Sans', 'sans', 1], ['Karla', 'sans', 1], ['DM Sans', 'sans', 1], ['Rubik', 'sans', 1]]],
  ['Lättlästa', [['Lexend', 'sans', 1], ['Atkinson Hyperlegible', 'sans', 1]]],
  ['Eleganta (serif)', [['Playfair Display', 'serif', 1], ['Merriweather', 'serif', 1], ['Lora', 'serif', 1], ['Crimson Text', 'serif', 1], ['Cormorant Garamond', 'serif', 1], ['EB Garamond', 'serif', 1], ['Libre Baskerville', 'serif', 1], ['Bitter', 'serif', 1]]],
  ['Handskrift', [['Pacifico', 'cursive', 0], ['Dancing Script', 'cursive', 1], ['Caveat', 'cursive', 1], ['Indie Flower', 'cursive', 0], ['Patrick Hand', 'cursive', 0], ['Shadows Into Light', 'cursive', 0], ['Satisfy', 'cursive', 0], ['Gloria Hallelujah', 'cursive', 0], ['Amatic SC', 'cursive', 1], ['Kalam', 'cursive', 1], ['Courgette', 'cursive', 0]]],
  ['Lekfulla', [['Chewy', 'cursive', 0], ['Lobster', 'cursive', 0], ['Bubblegum Sans', 'cursive', 0], ['Sniglet', 'cursive', 0]]],
  ['Skrivmaskin (mono)', [['Space Mono', 'monospace', 1], ['Courier Prime', 'monospace', 1], ['Inconsolata', 'monospace', 1]]],
  ['Systemtypsnitt (laddas inte från nätet)', [['Segoe UI', 'sans', -1], ['Georgia', 'serif', -1], ['Arial', 'sans', -1], ['Verdana', 'sans', -1], ['Trebuchet MS', 'sans', -1], ['Times New Roman', 'serif', -1], ['Courier New', 'monospace', -1], ['Comic Sans MS', 'cursive', -1]]]
];
