// French for the short editorial pieces: category header fallbacks, static
// page titles and descriptions, the /faqs answers and the guides' Shop labels.
// The long copy is in categorySeo.fr.*.ts and guides.fr.*.ts.
import type { FrenchEditorial } from "../i18n/editorial";

export const CATEGORY_INFO_FR: FrenchEditorial["categoryInfo"] = {
  "bunk-beds": {
    title: "Lits superposés",
    description: "Des lits superposés en bois massif faits pour durer. Du simple sur simple aux lits à quatre couchages, trouvez la solution gain de place qui convient à votre famille.",
  },
  "loft-beds": {
    title: "Lits mezzanine",
    description: "Gagnez de l'espace avec nos lits mezzanine solides, pour une chambre, une résidence étudiante ou toute pièce qui a besoin de rangement en hauteur.",
  },
  "single-beds": {
    title: "Lits classiques",
    description: "Des lits classiques aux lignes intemporelles, en format simple, double et grand lit. Une construction en bois massif pour une qualité durable.",
  },
  mattresses: {
    title: "Matelas",
    description: "Des matelas conçus pour le confort et le soutien. Trouvez celui qui convient à votre lit superposé, à votre lit mezzanine ou à votre lit classique.",
  },
  accessories: {
    title: "Rangement et accessoires",
    description: "Complétez la chambre avec nos solutions de rangement et nos accessoires : commodes, étagères et plus encore.",
  },
  bedroom: {
    title: "Chambre",
    description: "Des lits en bois massif pour tous les dormeurs : lits superposés, lits mezzanine et lits classiques faits pour durer de l'enfance à l'adolescence.",
  },
  dining: {
    title: "Salle à manger",
    description: "Tables, chaises, bancs et ensembles de salle à manger en bois massif. Un savoir-faire intemporel pour le cœur de la maison.",
  },
  living: {
    title: "Salon",
    description: "Tables basses, consoles, tables d'appoint, buffets, meubles TV et étagères en bois massif qui réchauffent tous les salons.",
  },
};

export const STATIC_PAGES_FR: FrenchEditorial["staticPages"] = {
  "/shipping": {
    title: "Livraison gratuite : information sur l'expédition | Forgali",
    description: "Comment fonctionne la livraison chez Forgali : livraison gratuite, délais de traitement, suivi et points à vérifier à l'arrivée de vos meubles.",
  },
  "/returns": {
    title: "Retours et annulations : politique de 30 jours | Forgali",
    description: "La politique de retour de Forgali : retours dans les 30 jours pour les articles non utilisés, modifications et annulations de commande, livraisons endommagées ou incorrectes.",
  },
  "/contact": {
    title: "Contactez Forgali : commandes et livraison",
    description: "Joignez Forgali au (365) 387-2345 ou à support@forgali.com. Un magasin de meubles canadien 100 % en ligne, sans salle d'exposition. Réponse en 24 heures.",
  },
  "/faqs": {
    title: "FAQ : livraison, assemblage, retours et garantie | Forgali",
    description: "Les réponses aux questions courantes sur les meubles Forgali : matériaux, délais de livraison, assemblage, retours, garantie et sécurité des enfants.",
  },
  "/about": {
    title: "À propos de Forgali | Anciennement Forgali Design Centre",
    description: "Forgali a commencé sous le nom de Forgali Design Centre, une salle d'exposition de meubles sur mesure près de Toronto. Nous vendons aujourd'hui en ligne des lits et des meubles en bois massif, livrés gratuitement.",
  },
  "/warranty": {
    title: "Garantie : couverture et réclamations | Forgali",
    description: "Ce que couvre la garantie limitée de Forgali, ce qu'elle ne couvre pas et comment faire une réclamation pour vos meubles en bois massif.",
  },
  "/safety-standards": {
    title: "Normes de sécurité des lits superposés et mezzanine | Forgali",
    description: "Comment les lits Forgali suivent les recommandations de Santé Canada : garde-corps, finis à faible teneur en COV et solidité, avec des conseils de sécurité pour les parents.",
  },
  "/assembly": {
    title: "Guide d'assemblage : conseils et instructions | Forgali",
    description: "Préparez le montage : conseils d'assemblage pour les meubles en bois massif, durées habituelles et comment obtenir des instructions de remplacement pour votre modèle.",
  },
  "/smart-deals": {
    title: "Solde de Noël : meubles en bois massif | Forgali",
    description: "Prix de solde de Noël sur les lits superposés, les lits mezzanine et les meubles en bois massif pour toutes les pièces, avec livraison gratuite.",
  },
  "/privacy": {
    title: "Politique de confidentialité | Forgali",
    description: "Comment Forgali recueille, utilise et protège vos renseignements personnels lorsque vous magasinez chez nous ou vous abonnez à nos courriels.",
  },
  "/terms": {
    title: "Conditions d'utilisation | Forgali",
    description: "Les conditions qui s'appliquent lorsque vous naviguez ou achetez chez Forgali, y compris les commandes, les prix et les retours.",
  },
};

export const SITE_FAQS_FR: FrenchEditorial["siteFaqs"] = [
  {
    question: "Quels matériaux sont utilisés pour les lits Forgali?",
    answer: "Nos lits sont faits de bois massif, pour la solidité et la durabilité, avec des finis résistants à faible teneur en COV.",
  },
  {
    question: "Combien de temps prend la livraison?",
    answer: "La livraison est gratuite pour toutes les commandes. La livraison standard prend de 12 à 18 jours ouvrables.",
  },
  {
    question: "Forgali a-t-elle une salle d'exposition ou un numéro de téléphone?",
    answer: "Le numéro de téléphone de Forgali est le (365) 387-2345, du lundi au vendredi, de 9 h à 17 h (HNE). Il n'y a pas de salle d'exposition : Forgali est un magasin entièrement en ligne. Les anciennes fiches de la salle d'exposition Forgali Design Centre au 2111 Dunwin Dr. à Mississauga, ainsi que celles d'anciens emplacements à Concord et à Vaughan, sur Keele Street ou Rivermede Road, ne sont plus à jour, et leurs numéros de téléphone, dont le (905) 820-2020, le (905) 820-9461 et le (905) 761-1167, ne sont plus en service. Vous pouvez aussi écrire à support@forgali.com; nous répondons en 24 heures, du lundi au vendredi.",
  },
  {
    question: "Faut-il assembler les lits?",
    answer: "Oui, tous les lits doivent être assemblés. Nous fournissons des instructions claires, étape par étape, et toute la quincaillerie nécessaire. La plupart des lits s'assemblent en 1 à 2 heures avec des outils de base.",
  },
  {
    question: "Quelle est votre politique de retour?",
    answer: "Nous acceptons les retours d'articles neufs, non utilisés et non assemblés dans les 30 jours suivant la livraison. Les frais de retour sont à la charge du client et des frais de remise en stock pouvant atteindre 20 % peuvent s'appliquer. Si un article arrive endommagé, défectueux ou incorrect, nous payons le retour et annulons les frais de remise en stock. Consultez notre page Retours pour tous les détails et pour demander une autorisation de retour.",
  },
  {
    question: "Offrez-vous une garantie?",
    answer: "Oui, nos lits sont couverts par une garantie contre les défauts de fabrication. Consultez notre page Garantie pour tous les détails.",
  },
  {
    question: "Puis-je personnaliser mon lit?",
    answer: "Plusieurs de nos lits sont offerts en différents finis et couleurs. Écrivez-nous pour connaître les options offertes selon vos besoins.",
  },
  {
    question: "Les lits sont-ils sécuritaires pour les enfants?",
    answer: "Nos lits pour enfants sont fabriqués et testés selon les normes de sécurité applicables aux meubles pour enfants, avec des finis à faible teneur en COV et une conception qui privilégie la sécurité des enfants.",
  },
  {
    question: "Et si j'ai besoin de pièces de remplacement?",
    answer: "Nous fournissons des pièces de remplacement pour tous nos produits. Écrivez à notre équipe de soutien avec votre numéro de commande et nous vous aiderons à obtenir ce qu'il vous faut.",
  },
];

export const GUIDES_INDEX_FR: FrenchEditorial["guidesIndex"] = {
  title: "Guides d'achat de meubles : dimensions et entretien | Forgali",
  description: "Des guides clairs pour choisir des meubles en bois massif au Canada : grandeur de table, banc ou chaises, tabourets de comptoir ou de bar, tables basses, consoles, meubles TV, buffets, bancs d'entrée, entretien du pin et finis.",
  h1: "Guides d'achat de meubles",
  lead: "Des réponses courtes et pratiques aux questions de dimensions et d'aménagement qu'on se pose avant d'acheter des meubles en bois massif, avec les mesures qui comptent.",
};
