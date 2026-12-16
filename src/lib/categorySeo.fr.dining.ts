// French (Quebec) copy for the dining category pages. Mirrors the "dining" and
// "dining|*" entries of BED_SEO in categorySeo.ts: same keys, same structure,
// same hrefs (the app adds the /fr prefix).

import type { CategorySeo } from "./categorySeo";

export const CATEGORY_SEO_FR_DINING: Record<string, CategorySeo> = {
  "dining": {
    seoTitle: "Mobilier de salle à manger Plank & Beam Canada | Forgali",
    seoDescription: "Tables, chaises, bancs, tabourets et ensembles de salle à manger Plank & Beam en bois massif au Canada. Livraison gratuite et retours dans les 30 jours.",
    h1: "Mobilier de salle à manger Plank & Beam",
    lead: "Tables, chaises, bancs et tabourets en bois massif pour les repas de tous les jours et les longs soupers.",
    intro: "Forgali est un détaillant canadien en ligne du mobilier de salle à manger Plank & Beam. Chaque table, banc et ensemble est fabriqué en bois massif sans nœuds avec des finis à faible teneur en COV appliqués à la main, et les chaises et tabourets reposent sur des structures en bois d'hévéa massif ou en bois franc. La livraison est gratuite, sans droits de douane ni frais de courtage à la réception.\n\nLa gamme comprend 28 tables de salle à manger et de cuisine, 19 chaises de salle à manger, 13 bancs, dont une banquette d'angle, 13 tabourets de comptoir et de bar et 14 ensembles de salle à manger prêts à commander. La plupart des meubles sont offerts en Pacane, Noyer, Blond et Noir, et certaines collections ajoutent le Blanc côtier, des finis brossés et des finis rustiques.",
    sections: [
      {
        h2: "Magasiner par meuble",
        body: "Commencez par la table, puis agencez les sièges. Les collections Classic, Modern, Verso, Contour et Mid-Century Modern partagent les mêmes finis pour les tables, les bancs et les chaises, de sorte qu'un ensemble composé à partir d'une seule collection a l'air d'avoir été acheté d'un seul coup.",
        links: [
          { label: "Tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Tables rondes et ovales", href: "/category/dining?subcategory=round-dining-tables" },
          { label: "Tables de cuisine", href: "/category/dining?subcategory=kitchen-tables" },
          { label: "Chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
          { label: "Bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
          { label: "Tabourets de comptoir", href: "/category/dining?subcategory=counter-stools" },
          { label: "Tabourets de bar", href: "/category/dining?subcategory=bar-stools" },
          { label: "Ensembles de salle à manger", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
      {
        h2: "Ensembles avec table de salle à manger",
        body: "Les 14 ensembles de salle à manger réunissent une table en bois massif et ses sièges dans une seule commande, à partir de 1\u00a0238\u00a0$. Le prix le plus bas est celui d'une table de 72 po avec deux bancs, dans les collections Mid-Century Modern, Classic, Modern et Contour. Les ensembles avec un banc et quatre chaises commencent à 1\u00a0503\u00a0$, et les ensembles avec six chaises à 1\u00a0698\u00a0$. Pour une pièce plus petite, il y a une table hauteur comptoir de 41 po avec quatre chaises, et pour huit personnes, une table Classic de 94 po avec deux bancs.",
        links: [
          { label: "Tous les ensembles de salle à manger", href: "/category/dining?subcategory=dining-sets" },
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
          { label: "Banc ou chaises?", href: "/guides/dining-bench-vs-chairs" },
        ],
      },
      {
        h2: "Mobilier de salle à manger en bois massif avec livraison gratuite",
        body: "Chaque commande est livrée gratuitement à votre porte. Les articles arrivent en boîte avec toute la quincaillerie et des instructions étape par étape. Les retours sont acceptés dans les 30 jours pour les articles neufs, non utilisés et non assemblés, et tout est couvert par une garantie limitée de 5 ans.",
        links: [
          { label: "Renseignements sur la livraison", href: "/shipping" },
          { label: "Retours", href: "/returns" },
          { label: "Garantie", href: "/warranty" },
          { label: "Comparaison des finis", href: "/guides/plank-and-beam-finishes" },
          { label: "Entretien du pin massif", href: "/guides/solid-pine-furniture-care" },
        ],
      },
    ],
    faqs: [
      { q: "Les meubles Plank & Beam sont-ils offerts au Canada?", a: "Oui. Forgali tient la gamme de salle à manger et de salon Plank & Beam pour la clientèle canadienne, avec la livraison gratuite et sans droits de douane ni frais de courtage." },
      { q: "Le mobilier de salle à manger Plank & Beam est-il en bois massif?", a: "Les tables, les bancs et les ensembles de salle à manger sont fabriqués en bois massif sans nœuds. Les chaises et les tabourets reposent sur des structures en bois d'hévéa massif ou en bois franc, et les chaises rembourrées ont une assise coussinée sur ces mêmes structures. Dans la gamme de salon, les buffets et les meubles télé n'utilisent du bois d'ingénierie que pour les panneaux arrière." },
      { q: "Les tables de salle à manger doivent-elles être assemblées?", a: "Oui. Les tables, les bancs et les chaises arrivent en boîte avec toute la quincaillerie et des instructions étape par étape, et les plateaux en trois panneaux des tables Classic et Modern se démontent de nouveau si vous déménagez." },
      { q: "Combien coûte la livraison?", a: "La livraison est gratuite pour chaque commande, sans droits de douane ni frais de courtage à payer à la réception. Consultez la page Livraison pour connaître les délais de livraison actuels." },
      { q: "Dans quels finis les meubles de salle à manger Plank & Beam sont-ils offerts?", a: "Les finis de base sont Pacane, Noyer, Blond et Noir. Les tables Classic et Modern ajoutent des versions brossées et le Blanc côtier, les meubles Camden sont offerts en Rustic Barnwood, Rustic Char et Rustic Honey, et les chaises rembourrées associent un fini de bois à une assise Ivoire, Sésame, Caramel ou Terracotta." },
    ],
  },
  "dining|dining-tables": {
    seoTitle: "Tables de salle à manger en bois massif Canada | Forgali",
    seoDescription: "28 tables de salle à manger en bois massif dès 432\u00a0$\u00a0: 48 à 94 po, rondes de 38 et 47 po, ovales, hauteur comptoir. Livraison gratuite, retours 30 jours.",
    h1: "Tables de salle à manger en bois massif au Canada",
    lead: "Des tables de salle à manger et de cuisine en bois massif, faites pour qu'on s'y rassemble tous les jours.",
    intro: "Chaque table est fabriquée en bois massif sans nœuds avec des finis à faible teneur en COV appliqués à la main. Vous obtenez le grain du vrai bois sans payer le prix d'un meuble fait sur mesure. Les tables rectangulaires vont de 48 po à 94 po, les tables rondes sont offertes en 38 et 47 po, et il y a deux tables ovales et deux tables hauteur comptoir pour les pièces plus petites.\n\nLa collection Classic est de style champêtre, avec un fini brossé texturé. Modern a des pattes carrées aux lignes nettes, Mid-Century Modern des pattes fuselées, Verso des pattes croisées de style scandinave, Contour des bords arrondis, Lido un pied central à lattes et Camden une allure rustique de planches. Toutes sont offertes en Pacane, Noyer, Blond et Noir, et les collections Classic et Modern ajoutent le Blanc côtier et des finis brossés.",
    sections: [
      {
        h2: "Quelle grandeur de table de salle à manger me faut-il?",
        body: "Comptez environ 24 po de bord de table par personne. Une table de 48 po accueille quatre personnes, une table de 60 po de quatre à six, une table de 72 po six, une table de 84 po de six à huit, et les tables Classic et Modern de 94 po en accueillent huit. Laissez au moins 36 po entre le bord de la table et le mur pour pouvoir reculer les chaises. Aucune de ces tables n'a de rallonge. Choisissez donc la grandeur en fonction de votre plus grand souper habituel plutôt que de vos repas de tous les jours.",
        links: [
          { label: "Tables de salle à manger rondes et ovales", href: "/category/dining?subcategory=round-dining-tables" },
          { label: "Tables de cuisine de 48 po", href: "/category/dining?subcategory=kitchen-tables" },
          { label: "Grandes tables de salle à manger, 84 et 94 po", href: "/category/dining?subcategory=large-dining-tables" },
          { label: "Tables de salle à manger hauteur comptoir", href: "/category/dining?subcategory=counter-height-tables" },
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
        ],
      },
      {
        h2: "Bancs et chaises assortis",
        body: "Chaque collection de tables a un banc assorti dans le même fini\u00a0: un banc de 60 po convient aux tables de 72 po, et les bancs de 83 et 85 po conviennent aux tables de 94 po. Les chaises commencent à 454\u00a0$, avec assise en bois ou rembourrée, et le tabouret de salle à manger Smythe est à 312\u00a0$. Vous pouvez aussi choisir un ensemble prêt à commander, où la table et les sièges sont vendus à un seul prix.",
        links: [
          { label: "Bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
          { label: "Chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
          { label: "Ensembles de salle à manger", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
    ],
    faqs: [
      { q: "Ces tables de salle à manger sont-elles en bois massif?", a: "Oui. Les tables Classic, Modern, Verso, Contour et Camden sont en pin massif sans nœuds, et les tables Mid-Century Modern sont en bois massif sans nœuds. Les tables Lido à pied central combinent le bois massif avec du bois d'hévéa et une âme en bois d'ingénierie dans la base." },
      { q: "Combien de personnes peuvent s'asseoir à une table de salle à manger de 72 po?", a: "Six confortablement, trois de chaque côté, ou huit en se serrant sur des bancs. Une table de 60 po accueille de quatre à six personnes et une table de 48 po en accueille quatre." },
      { q: "Est-ce que certaines tables s'allongent?", a: "Non. La gamme ne comprend ni rallonge ni mécanisme d'extension. Si vous recevez de grandes tablées, choisissez la table de 84 ou 94 po, ou jumelez une table de 72 po à des bancs, qui assoient plus de personnes par pied que des chaises." },
      { q: "La table est-elle difficile à assembler?", a: "Non. Chaque table est livrée avec toute la quincaillerie et des instructions étape par étape, et les plateaux en trois panneaux des tables Classic et Modern se démontent de nouveau pour les déplacer." },
      { q: "Le prix comprend-il la livraison?", a: "Oui. La livraison est gratuite pour chaque table, sans droits de douane ni frais de courtage." },
    ],
  },
  "dining|round-dining-tables": {
    seoTitle: "Table ronde de salle à manger Canada, bois massif | Forgali",
    seoDescription: "Tables de salle à manger rondes en bois massif de 38 et 47 po et ovales de 62 et 72 po, dès 432\u00a0$. Quatre à six places. Livraison gratuite, retours 30 jours.",
    h1: "Tables de salle à manger rondes en bois massif",
    lead: "Des tables rondes et ovales en bois massif qui gardent tout le monde à portée de main.",
    intro: "Une table ronde est la façon la plus simple d'asseoir quatre personnes dans une petite salle à manger ou une cuisine. Il n'y a pas de coins à contourner, tout le monde se fait face, et une table ronde de 47 po occupe moins de plancher qu'une table rectangulaire de 60 po tout en accueillant les mêmes quatre personnes. Les tables rondes Lido et Verso de 38 po conviennent aux coins-repas et aux condos où il faut loger une table pour deux à quatre personnes.\n\nLes tables rondes font partie des collections Classic, Verso, Contour et Lido, et les tables ovales des collections Verso et Lido. Classic repose sur quatre pattes, Verso a des pattes croisées, Contour a des bords arrondis et Lido repose sur un pied central à lattes, pour que personne n'ait une patte dans les jambes. Les tables rondes Contour et Lido et les deux tables ovales sont offertes en Pacane, Noyer, Blond et Noir, la table ronde Classic en Pacane brossé, Blond brossé, Coquillage brossé et Noir brossé ou en Blanc côtier, la table ronde Verso de 47 po en Pacane, Blond ou Noir et la table ronde Verso de 38 po en Pacane ou Blond.",
    sections: [
      {
        h2: "Tables de salle à manger rondes en bois, pas en placage",
        body: "Chaque table ronde présentée ici a un plateau en bois massif. Les tables rondes Classic, Verso et Contour sont en pin massif sans nœuds, la Verso sur des pattes en bois d'hévéa, et les tables Lido rondes et ovales associent un plateau en pin massif à un pied central en bois d'hévéa avec âme en bois d'ingénierie. Les huit tables mesurent 30 po de hauteur, la hauteur standard d'une table de salle à manger, et les finis à faible teneur en COV sont appliqués à la main. La table peut donc aller directement dans une cuisine.",
        links: [
          { label: "Comparaison des finis", href: "/guides/plank-and-beam-finishes" },
          { label: "Entretien du pin massif", href: "/guides/solid-pine-furniture-care" },
        ],
      },
      {
        h2: "Ronde ou ovale?",
        body: "Choisissez une table ronde de 38 po pour deux à quatre personnes, une ronde de 47 po pour quatre, une ovale de 62 po pour quatre avec plus d'espace pour les coudes, ou une ovale de 72 po pour asseoir six personnes. Les tables ovales conviennent mieux à une salle à manger étroite qu'une table ronde de même capacité, parce qu'elles sont moins larges.",
        links: [
          { label: "Toutes les tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
        ],
      },
      {
        h2: "Petites tables rondes de dînette",
        body: "Pour un coin-repas ou une cuisine de condo, les tables de 38 po sont le format dînette\u00a0: la table ronde Verso à 530\u00a0$ et la table ronde Lido à 653\u00a0$ accueillent chacune deux personnes au quotidien et quatre au besoin, sur moins de 8 pi carrés de plancher. Passez à 47 po si quatre personnes mangent ensemble la plupart des soirs.",
        links: [{ label: "Tables de cuisine pour petits espaces", href: "/category/dining?subcategory=kitchen-tables" }],
      },
      {
        h2: "Ensembles avec table ronde et chaises",
        body: "Il n'y a pas d'ensemble tout fait avec table ronde, alors composez le vôtre\u00a0: une table ronde de 47 po accueille quatre chaises sans accoudoirs, et la chaise Lido à dossier à barreaux a été conçue pour les tables Lido. Les chaises Windsor, Elio, Brio et Sereno s'agencent aux autres collections dans les mêmes finis, et la plupart sont vendues en ensemble de deux ou de quatre, pour que tout arrive en même temps.",
        links: [
          { label: "Chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
          { label: "Ensembles de salle à manger prêts à commander", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
    ],
    faqs: [
      { q: "Combien de personnes peuvent s'asseoir autour d'une table ronde de 47 po?", a: "Quatre confortablement. Une table ronde de 38 po accueille de deux à quatre personnes, et la table ovale de 72 po en accueille six." },
      { q: "Quel espace faut-il pour une table ronde de 47 po?", a: "Prévoyez environ 36 po entre le bord de la table et le mur ou le meuble voisin pour pouvoir reculer les chaises, soit un espace d'environ 10 pi de largeur pour une table ronde de 47 po et d'environ 9 pi pour une table ronde de 38 po." },
      { q: "Les tables rondes sont-elles en bois massif?", a: "Oui. Les tables rondes Classic, Verso et Contour ont un plateau en pin massif sans nœuds, et les tables Lido rondes et ovales combinent un plateau en pin massif avec du bois d'hévéa et une âme en bois d'ingénierie dans le pied central." },
      { q: "Les tables rondes ont-elles un pied central?", a: "Les tables Lido, oui. Leur pied central à lattes laisse l'espace libre pour les jambes. Les tables rondes Classic et Contour reposent sur des pattes, et les tables rondes Verso sur une base à pattes croisées." },
      { q: "La livraison coûte-t-elle un supplément?", a: "Non. La livraison est gratuite." },
    ],
  },
  "dining|kitchen-tables": {
    seoTitle: "Petite table de cuisine Canada, bois massif 48 po | Forgali",
    seoDescription: "Petites tables de cuisine de 48 po en bois massif pour quatre personnes, dès 432\u00a0$, en styles Classic, Modern, Mid-Century Modern et Verso. Livraison gratuite.",
    h1: "Petites tables de cuisine pour deux à quatre personnes",
    lead: "Des tables de cuisine compactes en bois massif pour quatre personnes.",
    intro: "Une table de 48 po est le format standard pour une cuisine où l'on mange, un coin-repas de condo ou un appartement. Elle accueille quatre personnes avec assez d'espace pour les coudes au quotidien, tout en laissant la place de circuler. Ces quatre tables sont les versions de 48 po des collections de salle à manger Classic, Modern, Mid-Century Modern et Verso. Les bancs et les chaises assortis sont donc offerts dans les mêmes finis si vous ajoutez des sièges plus tard.\n\nLes quatre sont en bois massif sans nœuds avec des finis à faible teneur en COV appliqués à la main. La table Classic a un fini brossé texturé et une allure champêtre, Modern a des pattes carrées, Mid-Century Modern des pattes fuselées et Verso des pattes croisées. Les finis sont Pacane, Noyer, Blond, Noir, Coquillage et Blanc côtier, selon la collection.",
    sections: [
      {
        h2: "Petites tables de cuisine pour deux à quatre personnes",
        body: "Les tables Modern, Verso et Mid-Century Modern mesurent 48 po sur 32 po, ce qui permet d'asseoir deux personnes de chaque côté long, ou deux personnes en laissant les bouts libres. La table Mid-Century Modern à 432\u00a0$ est la plus légère des quatre, à 45 lb, et elle est offerte en Noir. La Verso, à partir de 461\u00a0$, est offerte en Pacane, Noyer, Blond ou Noir. La Modern à 566\u00a0$ et la Classic à 583\u00a0$ ajoutent les finis brossés et le Blanc côtier.",
        links: [{ label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" }],
      },
      {
        h2: "Installer une table dans une petite cuisine",
        body: "Mesurez d'abord l'espace au sol. Une table de 48 po demande environ 48 po sur 32 po de plancher, plus 30 à 36 po de chaque côté où l'on recule des chaises. Si c'est trop juste, une table ronde de 38 po accueille deux ou trois personnes dans moins d'espace, et un banc placé du côté du mur fait gagner un autre pied de dégagement.",
        links: [
          { label: "Tables de salle à manger rondes", href: "/category/dining?subcategory=round-dining-tables" },
          { label: "Bancs de salle à manger de 48 po", href: "/category/dining?subcategory=dining-benches" },
        ],
      },
      {
        h2: "Tables de cuisine hauteur comptoir",
        body: "La table de salle à manger Classic hauteur comptoir est un carré de 41,5 po de côté, haut de 36 po, à partir de 461\u00a0$. Elle sert de comptoir-lunch, de coin pour les devoirs ou de plan de travail debout dans une cuisine ouverte, et l'ensemble de salle à manger hauteur comptoir y ajoute quatre chaises. Jumelez la table à des tabourets de comptoir de 24 à 26 po.",
        links: [
          { label: "Toutes les tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Tabourets de comptoir", href: "/category/dining?subcategory=counter-stools" },
        ],
      },
    ],
    faqs: [
      { q: "Combien de personnes peuvent s'asseoir à une table de cuisine de 48 po?", a: "Quatre, une de chaque côté ou deux par côté long. Pour six personnes, passez à une table de salle à manger de 60 ou 72 po." },
      { q: "Quelle est la plus petite table de cuisine que vous vendez?", a: "Les tables rondes de 38 po des collections Verso et Lido, qui accueillent de deux à quatre personnes. Les tables de 48 po présentées ici en accueillent quatre." },
      { q: "Puis-je utiliser un banc avec une table de 48 po?", a: "Oui. Un banc de 46 à 49 po assoit deux personnes le long d'un côté d'une table de 48 po. Il arrive à égalité avec le bord de la table plutôt que de se glisser dessous." },
      { q: "La table de cuisine est-elle en bois massif?", a: "Oui. Les quatre tables de 48 po sont en bois massif sans nœuds avec des finis à faible teneur en COV." },
      { q: "La livraison est-elle comprise?", a: "Oui. La livraison est gratuite pour chaque table." },
    ],
  },
  "dining|dining-chairs": {
    seoTitle: "Chaises de salle à manger en bois massif Canada | Forgali",
    seoDescription: "19 chaises et tabourets de salle à manger Plank & Beam dès 312\u00a0$, rembourrés ou à housse, à l'unité ou en ensemble de 2 et de 4. Livraison gratuite.",
    h1: "Chaises de salle à manger en bois massif",
    lead: "Des chaises de salle à manger sur structure en bois massif, vendues à l'unité ou en ensemble.",
    intro: "Les chaises de salle à manger Plank & Beam reposent sur des structures en bois d'hévéa massif ou en bois franc avec des finis à faible teneur en COV, dans les mêmes finis Pacane, Noyer, Blond et Noir que les tables. Les chaises Windsor et Lido sont tout en bois, à dossier à barreaux, et la Lido supporte jusqu'à 400 lb. Les chaises Elio, Brio, Loar et Sereno ajoutent une assise rembourrée en Ivoire, Sésame, Caramel, Terracotta, Marine ou Vert sapin. La chaise Chesnee porte une housse en sergé lavable à la machine, offerte en cinq couleurs, et le fauteuil Ernesto est entièrement rembourré en microsuède, pour le bout de la table.\n\nLa plupart des chaises sont vendues à l'unité, et les chaises Windsor, Lido et Solid Wood sont aussi offertes en ensemble de 2 et en ensemble de 4, à un prix par chaise plus bas. Le tabouret Smythe de 18 po est une option sans dossier pour une table de cuisine ou pour le bout de table des enfants.",
    sections: [
      {
        h2: "Assise en bois ou rembourrée?",
        body: "Les chaises à assise en bois, comme la Windsor, la Lido et la chaise Solid Wood, sont les plus faciles à garder propres et les plus durables avec des enfants. Les assises rembourrées des chaises Elio, Brio, Loar et Sereno sont plus confortables pour les longs soupers. La Chesnee se situe entre les deux\u00a0: une assise coussinée sous une housse que vous pouvez enlever et laver.",
        links: [
          { label: "Chaises de salle à manger rembourrées", href: "/category/dining?subcategory=upholstered-dining-chairs" },
          { label: "Ensembles de salle à manger avec chaises comprises", href: "/category/dining?subcategory=dining-sets" },
          { label: "Bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
        ],
      },
      {
        h2: "Chaises de salle à manger en ensemble de 2 et en ensemble de 4",
        body: "Acheter les chaises en ensemble coûte moins cher par chaise que de les acheter une à la fois. La chaise de salle à manger Solid Wood commence à 483\u00a0$ à l'unité, à 530\u00a0$ pour un ensemble de 2 et à 1\u00a0023\u00a0$ pour un ensemble de 4. La chaise Windsor commence à 461\u00a0$ à l'unité, à 636\u00a0$ pour deux et à 927\u00a0$ pour quatre. La chaise Lido et la chaise Solid Wood rembourrée sont aussi offertes en ensemble de 2, à partir de 636\u00a0$ et de 709\u00a0$.",
        links: [
          { label: "Chaises de salle à manger Solid Wood, ensemble de 4", href: "/product/solid-wood-dining-chair-set-of-4" },
          { label: "Chaises de salle à manger Windsor, ensemble de 4", href: "/product/windsor-dining-chair-set-of-4" },
          { label: "Chaises de salle à manger Solid Wood, ensemble de 2", href: "/product/solid-wood-dining-chair-set-of-2" },
          { label: "Toutes les chaises de salle à manger en ensemble de 2 et de 4", href: "/category/dining?subcategory=dining-chair-sets" },
        ],
      },
      {
        h2: "Combien de chaises autour de votre table",
        body: "Prévoyez 24 po de bord de table par chaise. Une table de 48 po reçoit quatre chaises, une table de 72 po en reçoit six et une table de 94 po en reçoit huit. Les chaises sans accoudoirs se placent plus près les unes des autres que le fauteuil Ernesto, qui demande un peu plus d'espace aux bouts de la table.",
        links: [
          { label: "Tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Tabourets de comptoir et de bar", href: "/category/dining?subcategory=bar-counter-chairs" },
        ],
      },
    ],
    faqs: [
      { q: "Les chaises de salle à manger sont-elles en bois massif?", a: "Les structures sont en bois d'hévéa massif ou en bois franc. La chaise Windsor est entièrement en bois franc, la Lido est en bois d'hévéa massif avec une capacité de 400 lb, et les chaises rembourrées ont une assise coussinée sur une structure en bois d'hévéa." },
      { q: "Les chaises sont-elles vendues en ensemble?", a: "Oui. Les chaises Windsor, Lido et Solid Wood sont vendues en ensemble de 2 à partir de 530\u00a0$ et en ensemble de 4 à partir de 927\u00a0$. Les autres chaises sont vendues à l'unité, et le fauteuil Ernesto et la Chesnee sont offerts en ensemble de 2." },
      { q: "La housse de la Chesnee se lave-t-elle?", a: "Oui. La housse en sergé s'enlève et se lave à la machine. Les versions à housse courte et à housse longue sont offertes en Chocolat, Écru, Béton, Bleu océan et Sable." },
      { q: "Les chaises s'agencent-elles aux tables?", a: "Oui. Les chaises sont offertes dans les mêmes finis Pacane, Noyer, Blond et Noir que les tables de salle à manger. Une chaise Lido s'agence donc à une table Lido, et une chaise Windsor aux tables Classic ou Modern." },
      { q: "Faut-il assembler les chaises?", a: "Oui, et la quincaillerie et les instructions sont comprises. Les chaises se montent rapidement." },
    ],
  },
  "dining|dining-benches": {
    seoTitle: "Bancs de salle à manger en bois massif Canada | Forgali",
    seoDescription: "13 bancs de salle à manger en bois massif de 46 à 85 po, plus la banquette d'angle Risa, dès 326\u00a0$. Livraison gratuite et retours dans les 30 jours.",
    h1: "Bancs de salle à manger en bois massif",
    lead: "Des bancs de salle à manger en bois massif qui assoient plus de monde dans moins d'espace.",
    intro: "Un banc assoit plus de personnes par pied que des chaises, se glisse entièrement sous la table quand personne n'y est assis et coûte moins cher que deux chaises. Ces bancs sont les sièges assortis aux tables de salle à manger Classic, Modern, Mid-Century Modern, Verso, Contour et Camden, dans les mêmes finis Pacane, Noyer, Blond, Noir, Blanc côtier et brossés.\n\nLes longueurs vont de 46 po pour une table de cuisine de 48 po, en passant par 58 à 61 po pour les tables de 72 po, jusqu'à 83 et 85 po pour les tables de 94 po. La banquette Risa est le seul meuble avec un dossier\u00a0: un banc d'angle de 63 po sur 63 po en pin massif et en bois franc pour un coin-repas, avec un coussin Crème ou Onyx en option. Il y a aussi un banc d'extérieur Modern, dont le fini est conçu pour une terrasse couverte.",
    sections: [
      {
        h2: "Quelle longueur de banc convient à votre table?",
        body: "Un banc devrait être de 12 à 14 po plus court que la table pour se glisser dessous. Les bancs de 46 à 49 po conviennent aux tables de 60 po, les bancs de 58 à 61 po aux tables de 72 po, et les bancs de 83 et 85 po aux tables de 94 po. Deux personnes s'assoient confortablement sur un banc de 48 po, trois sur un banc de 60 po et quatre sur un banc de 85 po.",
        links: [
          { label: "Tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Ensembles de salle à manger avec deux bancs", href: "/category/dining?subcategory=dining-sets" },
          { label: "Guide banc ou chaises", href: "/guides/dining-bench-vs-chairs" },
        ],
      },
      {
        h2: "Banc de salle à manger de style mid-century",
        body: "Le banc de salle à manger Mid-Century Modern mesure 58,75 po de longueur, 13,75 po de profondeur et 17,75 po de hauteur, sur des pattes fuselées et inclinées, en Noyer ou en Noir, à partir de 353\u00a0$. Il assoit trois personnes, s'agence à la table de salle à manger Mid-Century Modern de 72 po et sert aussi de banc d'entrée ou de banc de bout de lit.",
        links: [
          { label: "Banc de salle à manger Mid-Century Modern", href: "/product/mid-century-modern-dining-bench-59" },
          { label: "Meubles de style mid-century moderne", href: "/category/living?subcategory=mid-century-modern" },
          { label: "Bancs d'entrée", href: "/category/living?subcategory=entryway" },
        ],
      },
      {
        h2: "Banquette pour un coin-repas",
        body: "La banquette Risa s'installe dans un coin, en configuration gauche ou droite, assoit de trois à quatre personnes autour d'une table ronde de 47 po ou d'une table de cuisine de 48 po, et est livrée dans une seule boîte avec toute la quincaillerie. C'est le seul banc de la gamme avec un dossier, et le coussin est en option.",
        links: [
          { label: "Banquette Risa Plank & Beam", href: "/product/risa-banquette" },
          { label: "Tables de salle à manger rondes", href: "/category/dining?subcategory=round-dining-tables" },
          { label: "Guide de la banquette de coin-repas", href: "/guides/banquette-breakfast-nook" },
        ],
      },
    ],
    faqs: [
      { q: "Certains bancs de salle à manger ont-ils un dossier?", a: "La banquette d'angle Risa a un dossier bas et un coussin en option. Tous les autres bancs sont sans dossier, pour se glisser sous la table." },
      { q: "Les bancs sont-ils en bois massif?", a: "Oui. Les assises sont en bois massif sans nœuds, et le banc Verso associe l'assise en pin à des pattes en bois franc massif." },
      { q: "Combien de personnes peuvent s'asseoir sur un banc de salle à manger?", a: "Deux sur un banc de 46 à 49 po, trois sur un banc de 58 à 61 po et quatre sur un banc de 83 ou 85 po." },
      { q: "Un banc de salle à manger peut-il aller dehors?", a: "Seulement le banc d'extérieur Modern, dont le fini est conçu pour une terrasse ou une galerie couverte. Gardez-le à l'abri de la pluie et du soleil directs pour éviter qu'il s'abîme aux intempéries. Les bancs d'intérieur doivent rester à l'intérieur." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque banc." },
      { q: "Quelle est la hauteur d'un banc de salle à manger?", a: "Les bancs droits ont une assise de 17,75 po de hauteur et de 13,25 à 14 po de profondeur, ce qui convient à une table de salle à manger standard de 30 po." },
    ],
  },
  "dining|bar-counter-chairs": {
    seoTitle: "Tabourets de comptoir et de bar en bois Canada | Forgali",
    seoDescription: "13 tabourets de comptoir et de bar en bois massif dès 344\u00a0$, hauteur comptoir (24 à 26 po) ou bar (30 à 31 po), avec ou sans dossier. Livraison gratuite.",
    h1: "Tabourets de comptoir et de bar au Canada",
    lead: "Des tabourets de comptoir et de bar sur structure en bois massif, avec ou sans dossier.",
    intro: "Les tabourets de comptoir ont une assise de 24 à 26 po de hauteur et conviennent à un comptoir ou à un îlot de cuisine standard de 36 po. Les tabourets de bar ont une assise de 30 à 31 po de hauteur pour un bar de 42 po. Plank & Beam fabrique les deux hauteurs dans les mêmes modèles, ce qui permet d'agencer les tabourets d'un îlot de cuisine et d'un bar à la maison dans un seul fini.\n\nLes tabourets Smythe et Beryl sont sans dossier, avec une assise galbée, et se glissent entièrement sous le comptoir. Les chaises Solid Wood, Elio, Sereno, Brio et Loar ont un dossier, et les Elio, Sereno, Brio et Loar ajoutent une assise rembourrée en Ivoire, Sésame, Caramel, Terracotta, Marine ou Vert sapin. Les finis sont Pacane, Noyer, Blond et Noir, avec le Blanc antique pour la Sereno. La plupart sont vendus à l'unité, et les tabourets Smythe, Beryl et Solid Wood sont offerts en ensemble de 2 et en ensemble de 4.",
    sections: [
      {
        h2: "Hauteur comptoir ou hauteur bar?",
        body: "Mesurez du plancher jusqu'au dessous de votre comptoir. S'il est à 36 po, la hauteur standard des comptoirs de cuisine et de la plupart des îlots, il vous faut un tabouret de comptoir avec une assise de 24 à 26 po. S'il est à 42 po, il vous faut un tabouret de bar avec une assise de 30 à 31 po. Prévoyez de 10 à 12 po entre l'assise et le comptoir pour les jambes, et 24 po de largeur de comptoir par tabouret.",
        links: [
          { label: "Tabourets de comptoir, 24 à 26 po", href: "/category/dining?subcategory=counter-stools" },
          { label: "Tabourets de bar, 30 à 31 po", href: "/category/dining?subcategory=bar-stools" },
          { label: "Guide hauteur comptoir ou hauteur bar", href: "/guides/counter-vs-bar-height-stools" },
        ],
      },
      {
        h2: "Avec ou sans dossier?",
        body: "Les tabourets sans dossier comme le Smythe et le Beryl coûtent moins cher, à partir de 344\u00a0$, et disparaissent sous le comptoir quand on ne s'en sert pas, ce qui garde une petite cuisine dégagée. Les tabourets avec dossier conviennent mieux quand on reste assis longtemps, pour les devoirs à l'îlot ou pour un comptoir-lunch qui sert aussi de table de salle à manger. Pour cet usage, la chaise de comptoir rembourrée Loar est la plus confortable de la gamme.",
        links: [
          { label: "Tables de salle à manger hauteur comptoir", href: "/category/dining?subcategory=kitchen-tables" },
          { label: "Chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
        ],
      },
    ],
    faqs: [
      { q: "Quelle hauteur de tabouret me faut-il pour un îlot de cuisine?", a: "La plupart des îlots et des comptoirs de cuisine mesurent 36 po de hauteur, ce qui demande un tabouret de comptoir avec une assise à une hauteur de 24 à 26 po. Un bar de 42 po demande un tabouret de bar de 30 à 31 po." },
      { q: "Les tabourets sont-ils en bois massif?", a: "Oui. Les tabourets Smythe, Beryl, Elio, Sereno, Brio et Loar sont en bois d'hévéa massif, et les chaises de comptoir et de bar Solid Wood sont en bois massif sans nœuds. Les versions rembourrées ont une assise coussinée sur la structure en bois." },
      { q: "Les tabourets sont-ils vendus en ensemble?", a: "Oui. Les tabourets Smythe et Beryl sont vendus à l'unité ou en ensemble de 2 et en ensemble de 4, et les chaises de comptoir et de bar Solid Wood sont offertes en ensemble de 2." },
      { q: "Faut-il assembler les tabourets?", a: "Oui. La quincaillerie et les outils sont compris, et chaque tabouret se monte rapidement." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque tabouret." },
    ],
  },
  "dining|counter-stools": {
    seoTitle: "Tabourets de comptoir en bois massif Canada | Forgali",
    seoDescription: "Huit tabourets et chaises hauteur comptoir, assise de 24 à 26 po pour un comptoir de 36 po, avec ou sans dossier, dès 344\u00a0$. Livraison gratuite.",
    h1: "Tabourets et chaises hauteur comptoir",
    lead: "Des tabourets hauteur comptoir pour l'îlot de cuisine, avec ou sans dossier.",
    intro: "Un tabouret de comptoir vous assoit à un comptoir ou à un îlot de cuisine standard de 36 po avec environ 10 po de dégagement pour les jambes. Ces huit modèles sont les versions hauteur comptoir de la gamme de tabourets Plank & Beam\u00a0: les Smythe et Beryl sans dossier à 24 po, la chaise de comptoir Solid Wood et les chaises Elio et Sereno à 24 po, la Brio à 25 po et la chaise de comptoir rembourrée Loar à 26 po.\n\nTous reposent sur des structures en bois avec des finis à faible teneur en COV en Pacane, Noyer, Blond et Noir. Les Elio, Sereno, Brio et Loar ajoutent une assise rembourrée, et les Smythe et Beryl sont offerts en ensemble de 2 et en ensemble de 4.",
    sections: [
      {
        h2: "Quelle est la hauteur d'un tabouret de comptoir?",
        body: "Un tabouret hauteur comptoir a une assise à une hauteur de 24 à 26 po, ce qui convient à un comptoir de 35 à 37 po, et presque tous les comptoirs et îlots de cuisine mesurent 36 po. Il reste ainsi de 10 à 12 po entre l'assise et le dessous du comptoir. Si votre surface mesure de 41 à 43 po, c'est un bar, et il vous faut plutôt les tabourets de bar de 30 po.",
        links: [
          { label: "Guide hauteur comptoir ou hauteur bar", href: "/guides/counter-vs-bar-height-stools" },
          { label: "Tabourets de bar pour bars de 42 po", href: "/category/dining?subcategory=bar-stools" },
        ],
      },
      {
        h2: "Tabourets de comptoir sans dossier",
        body: "Les tabourets de comptoir Smythe et Beryl ont une assise galbée sans dossier. Ils se glissent donc entièrement sous le comptoir et gardent une petite cuisine dégagée. Ce sont les tabourets les moins chers de la gamme, à partir de 344\u00a0$ chacun, ou moins par tabouret en ensemble de 4.",
        links: [{ label: "Tous les tabourets de comptoir et de bar", href: "/category/dining?subcategory=bar-counter-chairs" }],
      },
      {
        h2: "Chaises hauteur comptoir avec dossier",
        body: "La chaise de comptoir Solid Wood est un modèle tout en bois avec dossier. Les Elio, Sereno et Brio ajoutent une assise coussinée, et la chaise de comptoir rembourrée Loar a le rembourrage le plus généreux, pour un îlot qui sert aussi de table familiale. Jumelez n'importe laquelle à la table Classic hauteur comptoir.",
        links: [{ label: "Tables hauteur comptoir", href: "/category/dining?subcategory=kitchen-tables" }],
      },
      {
        h2: "Tabourets de comptoir en bois",
        body: "Le Smythe est en bois d'hévéa massif de part en part, avec une assise en bois galbée, et la chaise de comptoir Solid Wood est en bois massif sans nœuds avec un dossier profilé. Les Beryl, Elio, Sereno et Brio posent une assise rembourrée sur une structure en bois d'hévéa, en cuir végane ou en bouclé, et la Loar associe des pattes en bois d'hévéa à du cuir végane. La structure de chaque tabouret est en bois. Le seul métal est le repose-pieds du Beryl.",
        links: [{ label: "Chaises de salle à manger dans les mêmes finis", href: "/category/dining?subcategory=dining-chairs" }],
      },
    ],
    faqs: [
      { q: "À quelle hauteur de comptoir ces tabourets conviennent-ils?", a: "À un comptoir ou à un îlot de 36 po, la hauteur standard. Les assises sont à une hauteur de 24 à 26 po, ce qui laisse environ 10 à 12 po pour les jambes." },
      { q: "Quelle est la différence entre un tabouret de comptoir et une chaise hauteur comptoir?", a: "Seulement le dossier. Les deux ont une assise de 24 à 26 po pour un comptoir de 36 po. La chaise hauteur comptoir ajoute un dossier pour rester assis plus longtemps." },
      { q: "Combien de tabourets de comptoir peut-on placer à un îlot?", a: "Comptez 24 po de comptoir par tabouret. Un îlot de 6 pi en reçoit trois, un îlot de 8 pi en reçoit quatre." },
      { q: "Les tabourets de comptoir sont-ils en bois massif?", a: "Le Smythe est en bois d'hévéa massif et la chaise de comptoir Solid Wood est en bois massif sans nœuds. Les Beryl, Elio, Sereno et Brio ont une structure en bois d'hévéa sous leur assise rembourrée, et la Loar a des pattes en bois d'hévéa sur une structure en bois d'ingénierie. Tous ont des finis à faible teneur en COV." },
      { q: "Puis-je acheter des tabourets de comptoir en ensemble?", a: "Oui. Les Smythe et Beryl sont offerts en ensemble de 2 et en ensemble de 4, et les Solid Wood, Elio, Sereno, Brio et Loar en ensemble de 2." },
    ],
  },
  "dining|bar-stools": {
    seoTitle: "Tabourets de bar en bois Canada, assise de 30 po | Forgali",
    seoDescription: "Cinq tabourets de bar en bois, assise de 30 à 31 po pour un bar de 42 po, avec ou sans dossier, dès 363\u00a0$. Livraison gratuite et retours dans les 30 jours.",
    h1: "Tabourets de bar en bois, assise de 30 à 31 po",
    lead: "Des tabourets hauteur bar conçus pour un bar de 42 po.",
    intro: "Les tabourets de bar sont plus hauts que les tabourets de comptoir\u00a0: l'assise est à une hauteur de 30 à 31 po, pour un bar de 42 po à la maison, un comptoir-lunch surélevé ou une table haute de style pub. Ces cinq modèles sont les versions hauteur bar de la gamme Plank & Beam. Chacun a donc son jumeau hauteur comptoir si vous avez aussi un îlot de 36 po à garnir.\n\nLes tabourets de bar Smythe et Beryl sont sans dossier, avec une assise galbée, et se vendent à partir de 363\u00a0$. La chaise hauteur bar Solid Wood a un dossier, et la chaise de bar Sereno ajoute une assise rembourrée en Ivoire. Les finis à faible teneur en COV sont Pacane, Noyer, Blond et Noir. Les Smythe et Beryl sont vendus en ensemble de 2 et en ensemble de 4, la chaise Solid Wood et la Sereno en ensemble de 2.",
    sections: [
      {
        h2: "Tabourets de bar de 30 po",
        body: "Les tabourets de bar Smythe et Sereno et la chaise hauteur bar Solid Wood ont tous une assise de 30 po, et celle du Beryl est à 31 po. Chacun convient à un bar de 41 à 43 po avec 11 à 12 po de dégagement pour les jambes. Le Beryl est l'option bois et métal, avec une base en bois d'hévéa massif, une assise en cuir végane et un repose-pieds en métal. Le Smythe est en bois d'hévéa massif, la chaise Solid Wood est en bois massif sans nœuds, et la Sereno pose une assise rembourrée sur une structure en bois d'hévéa massif.",
        links: [{ label: "Tous les tabourets de comptoir et de bar", href: "/category/dining?subcategory=bar-counter-chairs" }],
      },
      {
        h2: "Vérifiez la hauteur de votre bar avant de commander",
        body: "Mesurez du plancher jusqu'au dessous du bar. Une assise de 30 à 31 po convient à un bar de 41 à 43 po. Si votre surface est à 36 po, comme la plupart des comptoirs de cuisine, il vous faut plutôt un tabouret de comptoir, car un tabouret de bar vous laisserait les genoux contre le comptoir.",
        links: [
          { label: "Tabourets de comptoir pour comptoirs de 36 po", href: "/category/dining?subcategory=counter-stools" },
          { label: "Guide hauteur comptoir ou hauteur bar", href: "/guides/counter-vs-bar-height-stools" },
        ],
      },
      {
        h2: "Tabourets de bar, de comptoir ou de salle à manger?",
        body: "Trois hauteurs, trois usages. Un tabouret de bar de 30 à 31 po va avec un bar de 42 po, un tabouret de comptoir de 24 à 26 po avec un comptoir ou un îlot de cuisine de 36 po, et un tabouret de salle à manger de 18 po, comme le tabouret de salle à manger Smythe, avec une table standard de 30 po. Le Smythe est offert dans les trois hauteurs et le Beryl en hauteur comptoir et en hauteur bar, de sorte qu'un îlot et un bar dans la même cuisine peuvent s'agencer.",
        links: [
          { label: "Tabourets de comptoir", href: "/category/dining?subcategory=counter-stools" },
          { label: "Chaises et tabourets de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
        ],
      },
    ],
    faqs: [
      { q: "À quelle hauteur de bar ces tabourets conviennent-ils?", a: "À un bar de 42 po. Les assises sont à une hauteur de 30 à 31 po, ce qui laisse de 11 à 12 po pour les jambes sous un bar de cette hauteur." },
      { q: "Les tabourets de bar sont-ils en bois massif?", a: "Le Smythe est en bois d'hévéa massif, la chaise hauteur bar Solid Wood est en bois massif sans nœuds, et la Sereno a une structure en bois d'hévéa massif sous son assise rembourrée. Le Beryl a une base en bois d'hévéa massif avec une assise en cuir végane et un repose-pieds en métal. Tous ont des finis à faible teneur en COV." },
      { q: "Avez-vous des tabourets de bar en bois et métal?", a: "Le tabouret de bar Beryl associe une base en bois d'hévéa massif et une assise en cuir végane à un repose-pieds en métal. Les quatre autres sont tout en bois, à l'exception de l'assise rembourrée de la Sereno." },
      { q: "Les tabourets de bar ont-ils un dossier?", a: "La chaise hauteur bar Solid Wood et la chaise de bar Sereno ont un dossier. Les Smythe et Beryl sont sans dossier, pour se glisser sous le bar." },
      { q: "Y a-t-il une version hauteur comptoir assortie?", a: "Oui. Chaque tabouret de bar présenté ici existe en version hauteur comptoir de 24 à 26 po, dans les mêmes finis." },
    ],
  },
  "dining|dining-sets": {
    seoTitle: "Ensembles de salle à manger en bois massif Canada | Forgali",
    seoDescription: "14 ensembles de salle à manger en bois massif, 4 à 8 places, dès 1\u00a0238\u00a0$\u00a0: table de 72 po avec bancs ou chaises, table de 94 po pour huit. Livraison gratuite.",
    h1: "Ensembles de salle à manger en bois massif au Canada",
    lead: "Des ensembles de salle à manger en bois massif, avec la table et les sièges déjà agencés.",
    intro: "Avec un ensemble de salle à manger, vous n'avez rien à agencer vous-même\u00a0: la table et les sièges arrivent dans le même fini, dans des dimensions faites pour aller ensemble. La plupart des ensembles sont construits autour de la table Classic, Modern, Mid-Century Modern ou Contour de 72 po, qui accueille six personnes, et comprennent deux bancs, un banc et quatre chaises, ou six chaises. L'ensemble Classic de 94 po avec deux bancs accueille huit personnes, et l'ensemble hauteur comptoir avec quatre chaises en accueille quatre, à hauteur de table bar.\n\nChaque ensemble est en bois massif sans nœuds avec des finis à faible teneur en COV appliqués à la main. Les ensembles avec bancs commencent à 1\u00a0238\u00a0$, les ensembles avec un banc et quatre chaises à 1\u00a0503\u00a0$, et les ensembles avec six chaises assorties à 1\u00a0698\u00a0$. Les finis sont Pacane, Noyer, Blond, Noir et Blanc côtier, avec des versions brossées pour les ensembles Classic et Modern.",
    sections: [
      {
        h2: "Ensembles de salle à manger pour 6",
        body: "Tous les ensembles de 72 po accueillent six personnes. Deux bancs donnent l'allure la plus épurée et le plus de souplesse, puisqu'un banc reçoit trois adultes ou quatre enfants. Avec un banc et quatre chaises, les chaises vont aux bouts et sur les côtés, et le banc le long d'un mur. Six chaises, c'est l'option la plus formelle, et celle où les invités s'assoient et se lèvent le plus facilement.",
        links: [
          { label: "Chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
          { label: "Bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
        ],
      },
      {
        h2: "Ensembles de salle à manger pour 4 et pour 8",
        body: "Pour quatre personnes, l'ensemble hauteur comptoir réunit une table Classic hauteur comptoir et quatre chaises assorties. Pour huit, l'ensemble Classic de 94 po avec deux bancs de 85 po assoit quatre personnes par côté. S'il vous faut un format entre les deux, achetez séparément une table de 60 ou de 84 po et ajoutez le banc ou les chaises assortis.",
        links: [
          { label: "Tables de salle à manger", href: "/category/dining?subcategory=dining-tables" },
          { label: "Tabourets de comptoir", href: "/category/dining?subcategory=counter-stools" },
        ],
      },
    ],
    faqs: [
      { q: "Combien de personnes les ensembles de salle à manger accueillent-ils?", a: "Les ensembles de 72 po accueillent six personnes, l'ensemble Classic de 94 po avec bancs en accueille huit, et l'ensemble hauteur comptoir en accueille quatre." },
      { q: "Les ensembles de salle à manger sont-ils en bois massif?", a: "Oui. Les tables et les bancs sont en pin massif sans nœuds, et les ensembles avec chaises comprennent six chaises de salle à manger assorties en bois massif." },
      { q: "Les ensembles arrivent-ils assemblés?", a: "Non. La table et les sièges arrivent en boîte avec toute la quincaillerie et des instructions étape par étape." },
      { q: "L'ensemble est-il livré gratuitement?", a: "Oui. La livraison est gratuite pour chaque ensemble, sans droits de douane ni frais de courtage." },
    ],
  },
  "dining|mid-century-modern": {
    seoTitle: "Table de salle à manger Mid-Century Modern Canada | Forgali",
    seoDescription: "Table de salle à manger Mid-Century Modern en bois massif sans nœuds\u00a0: 72 po pour six, 48 po pour la cuisine, banc de 59 po et ensemble. Livraison gratuite.",
    h1: "Tables et bancs de salle à manger Mid-Century Modern",
    lead: "Des tables de salle à manger à pattes fuselées et un banc assorti, en bois massif sans nœuds.",
    intro: "Les meubles de salle à manger Mid-Century Modern ont les pattes fuselées et les plateaux sobres du design des années 1950 et 60, en bois massif sans nœuds avec un fini à faible teneur en COV appliqué à la main. Il y en a quatre\u00a0: une table de salle à manger de 72 po qui accueille six personnes, une table de cuisine de 48 po qui en accueille quatre, un banc de salle à manger de 59 po qui en assoit trois, et un ensemble de salle à manger qui réunit la table de 72 po et deux bancs.\n\nLa table de 72 po mesure 72 po sur 35,75 po et 30 po de hauteur, avec un plateau divisé en trois panneaux qui la rend plus facile à déplacer. La table de cuisine de 48 po mesure 48 po sur 32 po et 30 po de hauteur, avec un plateau en deux panneaux. Les deux tables sont offertes en Noir.",
    sections: [
      {
        h2: "Banc de salle à manger de style mid-century",
        body: "Le banc de salle à manger mesure 58,75 po de longueur, 13,75 po de profondeur et 17,75 po de hauteur, sur des pattes fuselées et inclinées, en Noyer ou en Noir. Il assoit trois personnes le long d'un côté de la table de 72 po, ce qui permet de mettre le banc d'un côté et des chaises de l'autre. Il sert aussi de banc d'entrée ou de banc de bout de lit. Pour un banc de chaque côté, l'ensemble de salle à manger comprend deux bancs qui se glissent entièrement sous la table quand on ne s'en sert pas.",
        links: [
          { label: "Tous les bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
          { label: "Guide banc de salle à manger ou chaises", href: "/guides/dining-bench-vs-chairs" },
        ],
      },
      {
        h2: "Table de salle à manger ou table de cuisine de style mid-century moderne?",
        body: "Mesurez d'abord la pièce. La table de 72 po convient à une pièce de 10 pi sur 12 pi, avec l'espace pour reculer les chaises, et accueille six personnes à 24 po chacune. La table de cuisine de 48 po convient à une cuisine où l'on mange, à un condo ou à un appartement et accueille quatre personnes, ou deux sur un banc placé du côté du mur. L'une comme l'autre peut aussi servir de bureau ou de table de bricolage.",
        links: [
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
          { label: "Petites tables de cuisine", href: "/category/dining?subcategory=kitchen-tables" },
        ],
      },
      {
        h2: "Agencer avec le salon",
        body: "Les meubles de salon Mid-Century Modern ont les mêmes pattes fuselées\u00a0: des tables basses, des tables d'appoint, une console avec rangement, des buffets, un meuble télé et des bancs d'entrée.",
        links: [
          { label: "Meubles de salon Mid-Century Modern", href: "/category/living?subcategory=mid-century-modern" },
          { label: "Guide du style mid-century moderne", href: "/guides/mid-century-modern-furniture" },
        ],
      },
    ],
    faqs: [
      { q: "Le mobilier de salle à manger Mid-Century Modern est-il en bois massif?", a: "Oui. Les tables et le banc sont en bois massif sans nœuds avec un fini à faible teneur en COV appliqué à la main." },
      { q: "Combien de personnes la table de salle à manger Mid-Century Modern accueille-t-elle?", a: "Six à la table de 72 po, ou quatre à la table de cuisine de 48 po. Le banc de 59 po assoit trois personnes." },
      { q: "Quels finis sont offerts?", a: "La table de 72 po, la table de cuisine de 48 po et l'ensemble de salle à manger sont offerts en Noir. Le banc de 59 po est offert en Noyer ou en Noir." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque meuble." },
    ],
  },
  "dining|dining-chair-sets": {
    seoTitle: "Ensemble de 2 ou 4 chaises de salle à manger Canada | Forgali",
    seoDescription: "Chaises de salle à manger en bois massif en ensemble de 2 ou de 4\u00a0: Windsor, Lido, Solid Wood et rembourrées. Pacane, Noyer, Blond, Noir. Livraison gratuite.",
    h1: "Chaises de salle à manger en ensemble de 2 et en ensemble de 4",
    lead: "Des chaises de salle à manger en bois massif vendues en ensembles assortis.",
    intro: "Un ensemble vous évite d'agencer les chaises une à la fois. La chaise Windsor et la chaise de salle à manger Solid Wood sont toutes deux offertes en ensemble de 2 ou en ensemble de 4, et la chaise Lido et la chaise Solid Wood rembourrée en ensemble de 2. Toutes sont faites de bois d'hévéa massif ou de bois franc avec un fini à faible teneur en COV.\n\nLes ensembles Windsor et Lido sont offerts en Pacane, Noyer, Blond et Noir, et la Lido supporte jusqu'à 400 lb. L'ensemble de 2 Solid Wood ajoute le Blanc. L'ensemble Solid Wood rembourré a une assise coussinée en Ardoise, Crème, Graphite ou Onyx sur une structure offerte en cinq finis.",
    sections: [
      {
        h2: "Ensemble de 4 chaises de salle à manger",
        body: "Deux chaises sont offertes en ensemble de 4\u00a0: la Windsor, tout en bois avec dossier à barreaux, et la chaise de salle à manger Solid Wood. Un ensemble de 4 garnit une table de cuisine de 48 po, ou les deux côtés longs d'une table de 72 po, en laissant de la place aux bouts pour deux autres chaises.",
        links: [
          { label: "Chaises de salle à manger Windsor, ensemble de 4", href: "/product/windsor-dining-chair-set-of-4" },
          { label: "Chaises de salle à manger Solid Wood, ensemble de 4", href: "/product/solid-wood-dining-chair-set-of-4" },
        ],
      },
      {
        h2: "D'autres chaises à commander par deux ou par quatre",
        body: "Les chaises Loar, Brio, Sereno, Elio et Chesnee ont chacune une seule fiche, et vous choisissez à l'unité, en ensemble de 2 ou en ensemble de 4 sur la page du produit. Le fauteuil Ernesto est offert à l'unité ou en ensemble de 2, pour les bouts de la table.",
        links: [
          { label: "Chaises de salle à manger rembourrées", href: "/category/dining?subcategory=upholstered-dining-chairs" },
          { label: "Toutes les chaises de salle à manger", href: "/category/dining?subcategory=dining-chairs" },
        ],
      },
      {
        h2: "Combien de chaises vous faut-il?",
        body: "Prévoyez 24 po de bord de table par chaise. Une table de 48 po reçoit quatre chaises, une table de 72 po en reçoit six et une table de 94 po en reçoit huit. Pour six, un ensemble de 4 et un ensemble de 2 de la même chaise et du même fini s'agencent parfaitement.",
        links: [
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
          { label: "Ensembles de salle à manger avec chaises comprises", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
    ],
    faqs: [
      { q: "Quelles chaises de salle à manger sont offertes en ensemble de 4?", a: "La chaise Windsor et la chaise de salle à manger Solid Wood sont vendues en ensemble de 4. Les chaises Loar, Brio, Sereno, Elio et Chesnee peuvent aussi être commandées en ensemble de 4 à partir de leur page de produit." },
      { q: "Quelles chaises de salle à manger sont offertes en ensemble de 2?", a: "Les chaises Windsor, Lido, Solid Wood et Solid Wood rembourrée sont vendues en ensemble de 2. Les chaises Loar, Brio, Sereno, Elio, Chesnee et Ernesto peuvent être commandées en ensemble de 2 à partir de leur page de produit." },
      { q: "Les chaises sont-elles en bois massif?", a: "Les chaises Windsor, Lido et Solid Wood sont en bois d'hévéa massif ou en bois franc avec un fini à faible teneur en COV." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque ensemble." },
    ],
  },
  "dining|upholstered-dining-chairs": {
    seoTitle: "Chaises de salle à manger rembourrées Canada | Forgali",
    seoDescription: "Chaises de salle à manger rembourrées, pattes en bois massif\u00a0: bouclé, cuir végane, microsuède ou housse lavable, en ensemble de 2 ou de 4. Livraison gratuite.",
    h1: "Chaises de salle à manger rembourrées",
    lead: "Des chaises de salle à manger coussinées en bouclé, en cuir végane, en microsuède et à housse.",
    intro: "Une assise rembourrée est le choix confortable pour les longs soupers. Plank & Beam en fabrique sept\u00a0: la Brio et la Sereno en bouclé, l'Elio avec un dossier en rotin et un coussin en bouclé, la Loar en cuir végane, la Chesnee sous une housse en sergé, le fauteuil Ernesto en microsuède et la chaise Solid Wood avec une assise coussinée.\n\nLa Brio et la Sereno reposent sur des structures en bois d'hévéa massif. L'Elio et l'Ernesto combinent le bois d'hévéa massif et le bois d'ingénierie, et la Loar a une structure en bois d'ingénierie sur des pattes en bois d'hévéa. La chaise Solid Wood est en bois massif sans nœuds.",
    sections: [
      {
        h2: "Chaises de salle à manger en bouclé",
        body: "La Sereno est rembourrée en bouclé ivoire sur une structure Pacane, Blanc antique ou Noyer. La Brio associe un bouclé Ivoire, Vert sapin ou Marine à une structure Pacane, Blond, Noir ou Noyer. L'Elio a un dossier en rotin et un coussin en bouclé Ivoire, Terracotta ou Noir.",
        links: [
          { label: "Chaise de salle à manger Sereno", href: "/product/sereno-dining-chair" },
          { label: "Chaise de salle à manger Brio", href: "/product/brio-dining-chair" },
          { label: "Chaise de salle à manger Elio", href: "/product/elio-dining-chair" },
        ],
      },
      {
        h2: "Chaises de salle à manger à l'aspect cuir ou à housse",
        body: "La Loar est rembourrée en cuir végane Caramel, Sésame ou Noir, qui se nettoie d'un coup de chiffon. La Chesnee porte une housse en sergé lavable à la machine, longue ou courte, en Écru, Chocolat, Béton, Bleu océan ou Sable. Elle convient donc à une maison avec des enfants.",
        links: [
          { label: "Chaise de salle à manger rembourrée Loar", href: "/product/loar-upholstered-dining-chair" },
          { label: "Chaise Chesnee, housse longue", href: "/product/chesnee-dining-chair-long-slipcover" },
          { label: "Chaise Chesnee, housse courte", href: "/product/chesnee-dining-chair-short-slipcover" },
        ],
      },
      {
        h2: "Fauteuil de salle à manger rembourré",
        body: "L'Ernesto est le seul fauteuil de la gamme, entièrement rembourré en microsuède Crème, Mousse ou Anthracite. Il mesure 25,25 po de largeur, alors prévoyez plus d'espace que pour une chaise sans accoudoirs. La plupart des gens en placent une paire aux bouts de la table, avec des chaises sans accoudoirs sur les côtés.",
        links: [
          { label: "Fauteuil de salle à manger Ernesto", href: "/product/ernesto-dining-armchair" },
          { label: "Chaises de salle à manger en ensemble de 2 et de 4", href: "/category/dining?subcategory=dining-chair-sets" },
        ],
      },
    ],
    faqs: [
      { q: "Quelle chaise de salle à manger rembourrée est la plus facile à nettoyer?", a: "La Chesnee a une housse en sergé qui s'enlève et se lave à la machine, et la Loar est en cuir végane, qui se nettoie d'un coup de chiffon." },
      { q: "Puis-je acheter des chaises de salle à manger rembourrées en ensemble?", a: "Oui. Les chaises Loar, Brio, Sereno, Elio et Chesnee sont offertes à l'unité, en ensemble de 2 ou en ensemble de 4. Le fauteuil Ernesto et la chaise Solid Wood rembourrée sont offerts à l'unité ou en ensemble de 2." },
      { q: "Les structures sont-elles en bois massif?", a: "La Brio et la Sereno ont une structure en bois d'hévéa massif et la chaise Solid Wood est en bois massif sans nœuds. L'Elio et l'Ernesto combinent le bois d'hévéa massif et le bois d'ingénierie, et la Loar et la Chesnee ont des pattes en bois d'hévéa avec du bois d'ingénierie dans la structure ou l'assise." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque chaise." },
    ],
  },
  "dining|large-dining-tables": {
    seoTitle: "Grande table de salle à manger Canada, 84 et 94 po | Forgali",
    seoDescription: "Grandes tables de salle à manger en pin massif pour huit personnes\u00a0: Classic et Modern de 84 po et de 94 po, 30 po de haut, bancs assortis. Livraison gratuite.",
    h1: "Grandes tables de salle à manger\u00a0: 84 et 94 po",
    lead: "De longues tables de salle à manger en pin massif pour huit personnes.",
    intro: "Si vous recevez pendant les Fêtes, achetez la table en fonction du grand souper. Voici les plus longues tables de salle à manger Plank & Beam\u00a0: la Classic et la Modern, chacune en 84 po et en 94 po de longueur. Les quatre sont en pin massif, mesurent 30 po de hauteur et accueillent chacune jusqu'à huit personnes.\n\nAucune n'a de rallonge. La longueur que vous achetez est donc celle sur laquelle vous recevrez.",
    sections: [
      {
        h2: "Table de salle à manger de 84 po",
        body: "Les tables Classic et Modern de 84 po mesurent toutes deux 84 po sur 36 po. La Classic est offerte en Coquillage brossé et la Modern en Noir brossé. Prévoyez une pièce d'environ 13 pi de longueur pour pouvoir reculer les chaises aux deux bouts.",
        links: [
          { label: "Table de salle à manger Classic, 84 po", href: "/product/classic-dining-table-84" },
          { label: "Table de salle à manger Modern, 84 po", href: "/product/modern-dining-table-84" },
        ],
      },
      {
        h2: "Table de salle à manger de 94 po",
        body: "Les tables de 94 po mesurent 93,75 po de longueur. La Classic mesure 35,75 po de largeur, en Pacane brossé ou en Coquillage brossé. La Modern mesure 37,75 po de largeur, en Noir brossé ou en Pacane brossé. Prévoyez une pièce d'environ 14 pi de longueur.",
        links: [
          { label: "Table de salle à manger Classic, 94 po", href: "/product/classic-dining-table-94" },
          { label: "Table de salle à manger Modern, 94 po", href: "/product/modern-dining-table-94" },
        ],
      },
      {
        h2: "Des sièges pour une longue table",
        body: "Prévoyez 24 po de bord de table par chaise. Un long banc placé d'un côté assoit plus d'enfants que des chaises. Le banc Classic mesure 86 po de longueur et le banc Modern, 82,75 po.",
        links: [
          { label: "Bancs de salle à manger", href: "/category/dining?subcategory=dining-benches" },
          { label: "Chaises de salle à manger en ensemble de 2 et de 4", href: "/category/dining?subcategory=dining-chair-sets" },
          { label: "Guide des dimensions de table de salle à manger", href: "/guides/dining-table-size" },
        ],
      },
    ],
    faqs: [
      { q: "Combien de personnes peuvent s'asseoir à une table de salle à manger de 84 po?", a: "Jusqu'à huit\u00a0: trois de chaque côté et une à chaque bout." },
      { q: "Combien de personnes peuvent s'asseoir à une table de salle à manger de 94 po?", a: "Huit, avec plus d'espace pour les coudes qu'à la table de 84 po." },
      { q: "Quelle grandeur de pièce faut-il pour une grande table de salle à manger?", a: "Environ 13 pi de longueur pour une table de 84 po et environ 14 pi pour une table de 94 po, pour pouvoir reculer les chaises aux deux bouts." },
      { q: "Est-ce que les grandes tables s'allongent?", a: "Non. Aucune table de salle à manger Plank & Beam n'a de rallonge." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque table." },
    ],
  },
  "dining|counter-height-tables": {
    seoTitle: "Tables de salle à manger hauteur comptoir Canada | Forgali",
    seoDescription: "Tables de salle à manger hauteur comptoir en pin massif, hautes de 36 po, carrées de 41 po, et un ensemble avec quatre chaises. Livraison gratuite.",
    h1: "Tables de salle à manger hauteur comptoir",
    lead: "Des tables en pin massif à la hauteur d'un comptoir de cuisine.",
    intro: "Une table hauteur comptoir mesure 36 po de hauteur, comme un comptoir de cuisine, soit six pouces de plus qu'une table de salle à manger standard. Elle convient à une cuisine où l'on mange ou à un condo, et elle sert de surface de préparation supplémentaire à côté du comptoir.\n\nIl y a deux tables, toutes deux en pin massif, en Pacane brossé ou en Coquillage brossé. La Classic est un carré de 41,5 po de côté et la Modern, un carré de 41 po de côté. Chacune accueille quatre personnes.",
    sections: [
      {
        h2: "Ensemble de salle à manger hauteur comptoir",
        body: "L'ensemble de salle à manger hauteur comptoir réunit une table carrée de 41 po et quatre chaises de comptoir. La table est offerte en Pacane brossé ou en Coquillage brossé et les chaises en Blond, Noir ou Pacane.",
        links: [
          { label: "Ensemble de salle à manger hauteur comptoir avec 4 chaises", href: "/product/counter-height-dining-set-with-4-chairs" },
          { label: "Tous les ensembles de salle à manger", href: "/category/dining?subcategory=dining-sets" },
        ],
      },
      {
        h2: "Quels tabourets conviennent à une table hauteur comptoir?",
        body: "Une table de 36 po demande des tabourets de comptoir avec une assise d'environ 24 po de hauteur. Les tabourets de bar avec une assise de 30 po sont trop hauts pour elle.",
        links: [
          { label: "Tabourets hauteur comptoir", href: "/category/dining?subcategory=counter-stools" },
          { label: "Guide hauteur comptoir ou hauteur bar", href: "/guides/counter-vs-bar-height-stools" },
        ],
      },
    ],
    faqs: [
      { q: "Quelle est la hauteur d'une table de salle à manger hauteur comptoir?", a: "36 po, la hauteur d'un comptoir de cuisine standard. Une table de salle à manger standard mesure 30 po." },
      { q: "Combien de personnes une table hauteur comptoir accueille-t-elle?", a: "Quatre aux tables carrées de 41 po, une de chaque côté." },
      { q: "Quelle hauteur de tabouret me faut-il?", a: "Un tabouret de comptoir avec une assise d'environ 24 po de hauteur." },
      { q: "La livraison est-elle gratuite?", a: "Oui. La livraison est gratuite pour chaque table." },
    ],
  },
};
