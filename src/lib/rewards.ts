import { whatsappLink } from "./format";

/* ------------------------------------------------------------------ */
/* Compagnies de transfert d'argent                                  */
/* ------------------------------------------------------------------ */

export type ProviderField = {
  key: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  hint?: string;
};

export type Provider = {
  id: string;
  label: string;
  /** Champs affichés UNIQUEMENT pour cette compagnie. */
  fields: ProviderField[];
};

export const PROVIDERS: Provider[] = [
  {
    id: "wu",
    label: "Western Union (WU)",
    fields: [
      { key: "mtcn", label: "MTCN — numéro de contrôle du transfert (10 chiffres)", required: true, placeholder: "ex. 1234567890" },
      { key: "sender", label: "Nom de l'expéditeur (tel qu'au transfert)", required: true },
      { key: "amountSent", label: "Montant envoyé", required: true, placeholder: "ex. 122333" },
      { key: "currency", label: "Devise envoyée", required: true, placeholder: "CAD, EUR, USD…" },
      { key: "fromCountry", label: "Pays d'envoi", required: true },
      { key: "toCountry", label: "Pays de retrait", required: true, placeholder: "Côte d'Ivoire" },
    ],
  },
  {
    id: "moneygram",
    label: "MoneyGram",
    fields: [
      { key: "orderNumber", label: "Numéro de commande / Reference Number", required: true },
      { key: "sender", label: "Nom de l'expéditeur", required: true },
      { key: "amountSent", label: "Montant envoyé", required: true },
      { key: "currency", label: "Devise envoyée", required: true },
      { key: "fromCountry", label: "Pays d'envoi", required: true },
      { key: "toCountry", label: "Pays de retrait", required: true },
    ],
  },
  {
    id: "ria",
    label: "Ria",
    fields: [
      { key: "pin", label: "PIN Number (code PIN Ria)", required: true },
      { key: "orderNumber", label: "Numéro de transaction (Order Number)", required: true },
      { key: "sender", label: "Nom de l'expéditeur", required: true },
      { key: "amountSent", label: "Montant envoyé", required: true },
      { key: "currency", label: "Devise envoyée", required: true },
      { key: "fromCountry", label: "Pays d'envoi", required: true },
      { key: "toCountry", label: "Pays de retrait", required: true },
    ],
  },
  {
    id: "other",
    label: "Autre compagnie",
    fields: [
      { key: "companyName", label: "Nom de la compagnie", required: true },
      { key: "withdrawalCode", label: "Code de retrait / code spécifique", required: true },
      { key: "sender", label: "Nom de l'expéditeur", required: true },
      { key: "amountSent", label: "Montant envoyé", required: true },
      { key: "currency", label: "Devise envoyée", required: true },
      { key: "fromCountry", label: "Pays d'envoi", required: true },
      { key: "toCountry", label: "Pays de retrait", required: true },
    ],
  },
];

export function getProvider(id: string): Provider | undefined {
  return PROVIDERS.find((provider) => provider.id === id);
}

/* ------------------------------------------------------------------ */
/* Contenus spirituels de la fiche de récompense                        */
/* ------------------------------------------------------------------ */

/** Verset du ministère (fixe, présent sur chaque fiche). */
export const MINISTRY_VERSE =
  "« Béni soit Dieu, le Père de notre Seigneur Jésus-Christ ! » — 1 Pierre 1:3";

/** Versets proposés pour le verset personnel de chaque gagnant. */
export const PERSONAL_VERSES = [
  "« L'Éternel est mon berger : je ne manquerai de rien. » — Psaume 23:1",
  "« Je puis tout par celui qui me fortifie. » — Philippiens 4:13",
  "« Tout ce que vous demanderez en priant, croyez que vous l'avez reçu. » — Marc 11:24",
  "« Le Seigneur est ma lumière et mon salut : qui craindrais-je ? » — Psaume 27:1",
  "« Car je connais les projets que je forme pour vous… des projets de paix et non de malheur. » — Jérémie 29:11",
  "« Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos. » — Matthieu 11:28",
  "« Cherchez premièrement le royaume de Dieu et sa justice. » — Matthieu 6:33",
  "« Heureux ceux qui se confient en l'Éternel ! » — Psaume 146:5",
  "« Je vous exhorte à porter du fruit… » — Jean 15:16 (version courte)",
  "« La paix de Dieu, qui surpasse toute intelligence, gardera vos cœurs. » — Philippiens 4:7",
];

/** Mot préparant le participant à la prochaine campagne. */
export const NEXT_CAMPAIGN_WORD =
  "Que cette récompense soit pour toi un témoignage de la fidélité de Dieu. Prépare-toi pour la prochaine campagne Vino-Esvi : de nouvelles questions, de nouveaux défis, et une nouvelle occasion de remporter pour Jésus Christ. Que l'Éternel te bénisse et te garde !";

/** Message WhatsApp préparé avec le lien individuel de récompense. */
export function rewardWhatsappMessage(params: {
  firstName: string;
  amount: number;
  url: string;
  campaignLabel: string;
}): string {
  return `Shalom ${params.firstName} ! 🕊️\n\nTa récompense de la campagne « ${params.campaignLabel} » est prête : ${params.amount.toLocaleString("fr-FR")} FCFA.\n\nConsulte ta fiche personnelle et sécurisée (lien privé, ne le partage pas) :\n${params.url}\n\nRécupère ton argent au guichet de la compagnie de transfert indiquée sur la fiche, muni de ta pièce d'identité et du code fourni.\n\nVINO-ESVI – Vie Nouvelle, Espérance Vivante. « ${MINISTRY_VERSE} »`;
}

export function rewardWhatsappLink(whatsapp: string, message: string): string {
  return whatsappLink(whatsapp, message);
}

/** Instructions de retrait affichées sur la fiche. */
export const WITHDRAWAL_INSTRUCTIONS = [
  "Présentez-vous au guichet de la compagnie choisie (indiquée sur cette fiche).",
  "Munissez-vous d'une pièce d'identité officielle en cours de validité.",
  "Communiquez le code de retrait et le nom du bénéficiaire exactement comme indiqués ci-dessous.",
  "Vérifiez le montant crédité avant de signer le reçu.",
  "Ce lien est strictement personnel : ne le transmettez à personne.",
];
