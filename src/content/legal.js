/**
 * Privacy policy, terms of use and account-deletion instructions.
 *
 * Plain data (no React, no "@/" imports) so that the same text is used by the app
 * (src/pages/LegalPage.jsx) and by the build step that writes these pages as static
 * HTML (scripts/seo/build.mjs) — Google Play reads the privacy policy URL directly.
 *
 * A section is { h, p: [paragraphs], list: [items] }; any field may be omitted.
 * Keep the French and English versions in step when changing either.
 */

export const LEGAL_UPDATED = '2026-12-11';
export const LEGAL_CONTACT = 'contact@investraders.net';

const en = {
  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated: 11 December 2026',
    intro: 'This policy explains what personal data Investraders collects, why, who can see it, and how you can access or delete it. It applies to the website www.investraders.net and to the Investraders Android app, which shows the same service.',
    sections: [
      { h: '1. Who we are', p: ['Investraders operates an online platform that connects innovators, companies and project promoters with investors and institutions in Tunisia and beyond. For any question about your data, write to contact@investraders.net.'] },
      {
        h: '2. Data we collect',
        list: [
          'Account: your name, email address and password (stored only in hashed form by our authentication provider). If you sign in with Google, we receive your name, email address and profile photo from Google.',
          'Profile: anything you choose to add — photo, cover image, headline, biography, location, member type (innovator, investor…), language and matching preferences.',
          'Content you share: posts, comments, reactions, stories, circle questions and answers, polls, and the photos, videos and documents you upload.',
          'Private messages you exchange with other members.',
          'Business information: investment projects and investor or fund listings you publish (including the contact email and phone number you enter), introduction requests and expressions of interest.',
          'Registrations: event registrations (name, email, phone, company, role, sector, photo) and training registrations (name, email, phone, company).',
          'Safety: reports you submit and the members you block.',
          'Technical: anonymous, aggregated page-view statistics (Vercel Web Analytics, which uses no cookies and does not track you across sites), and settings stored on your device (sign-in session, language, theme).',
        ],
        p: ['We do not collect your precise location, your contacts or any payment information. The app only accesses your camera or files when you choose a photo, video or document to upload.'],
      },
      {
        h: '3. How we use it',
        list: [
          'To provide the service: your account, the feed, circles, messaging, notifications and the investment directory.',
          'Matchmaking: to rank investors, funds, projects and members against what you are looking for, using your profile, your posts and the preferences you save. Every score shows the criteria behind it.',
          'Platform statistics: posts, comments and circle answers are analysed automatically (topic and sentiment) to produce aggregate figures shown in dashboards. No decision with legal or similar effect is made about you by this analysis.',
          'AI-assisted features: a few features send the relevant text to an AI provider (Groq) through our server to produce an answer. The text is not used to identify you.',
          'Safety and moderation: to review reports, enforce our terms and protect members.',
          'Service emails: account confirmation, password reset and important notices.',
        ],
        p: ['We do not sell your data and do not use it for advertising.'],
      },
      {
        h: '4. Who can see your data',
        list: [
          'Your profile and public posts are visible to signed-in members.',
          'Investment projects and investor listings you publish are public on the web, including to search engines.',
          'Content posted inside a circle is visible according to that circle’s privacy setting.',
          'Private messages are visible only to the two participants — not even to our administrators.',
          'Our administrators can see reports and the information needed to moderate the platform.',
        ],
      },
      {
        h: '5. Service providers',
        p: ['We rely on providers that process data on our behalf and only to run the service: Supabase (database, authentication and file storage), Vercel (website hosting and anonymous statistics), Groq (AI text processing for specific features) and Google (only if you choose to sign in with Google). These providers may process data outside Tunisia, including in the European Union and the United States.'],
      },
      {
        h: '6. How long we keep it',
        p: [
          'We keep your data while your account exists. When you delete your account, your profile, content, messages, registrations and listings are deleted immediately and permanently. Copies may remain in encrypted backups for a limited period until they are overwritten.',
          'We keep a minimal record that an account was deleted (an internal identifier, without your name or contact details) for security and audit purposes.',
        ],
      },
      {
        h: '7. Your rights',
        list: [
          'Access and correct your data at any time by editing your profile.',
          'Delete your account and data from the app (Menu → Settings & privacy → Delete account) or at www.investraders.net/account-deletion.',
          'Ask any question, or object to a use of your data, by writing to contact@investraders.net.',
        ],
        p: ['These rights are provided under Tunisian Organic Law No. 2004-63 on the protection of personal data and, for people in the European Union, the GDPR. In Tunisia you may also contact the Instance Nationale de Protection des Données Personnelles (INPDP).'],
      },
      { h: '8. Security', p: ['Data is transferred over encrypted connections (HTTPS) and the database enforces access rules on every table, so each member can only read and change what they are allowed to. No system is perfectly secure; tell us at contact@investraders.net if you notice a problem.'] },
      { h: '9. Age', p: ['Investraders is a professional network for adults. You must be at least 18 years old to create an account.'] },
      { h: '10. Changes', p: ['We may update this policy. The date at the top shows the latest version, and we will notify members in the app of any significant change.'] },
    ],
  },
  terms: {
    title: 'Terms of use',
    updated: 'Last updated: 11 December 2026',
    intro: 'These terms govern your use of Investraders on the web and in the app. By creating an account or using the service you agree to them, and to our privacy policy.',
    sections: [
      { h: '1. Who can use Investraders', p: ['You must be at least 18 years old and give accurate information about yourself and the organisation you represent. You are responsible for your account and for keeping your password secret.'] },
      { h: '2. Your content', p: ['You keep the rights to what you post. You allow Investraders to display it on the platform to the audience you choose, and to process it as described in the privacy policy. You are responsible for what you publish and must have the right to share it.'] },
      {
        h: '3. What is not allowed',
        list: [
          'Illegal content, or content that promotes illegal activity.',
          'Scams, fraudulent or misleading investment offers, and false claims about returns, guarantees or approvals.',
          'Harassment, threats, hate speech or discrimination.',
          'Sexual or violent content.',
          'Spam, unsolicited bulk messages and fake engagement.',
          'Impersonating a person, company or institution.',
          'Malware, attempts to access other accounts, and automated collection of members’ data.',
        ],
      },
      {
        h: '4. Reporting, blocking and moderation',
        p: ['You can report any post or member, and block any member, from the app. Blocked members cannot message you or send you connection requests, and their content is hidden from you. We review reports and may remove content, restrict features or suspend or close accounts that break these terms.'],
      },
      {
        h: '5. No investment advice',
        p: ['Projects, investor listings, match scores, statistics and posts are information shared by members or computed automatically. They are not financial, legal or tax advice and not an offer to buy or sell securities. Listings are not verified unless marked as such. Investraders is not a broker and does not handle funds; do your own due diligence before any decision.'],
      },
      { h: '6. Our service', p: ['The platform, its design and its software belong to Investraders. We may change, suspend or discontinue features. The service is provided as is, without warranty, and to the extent permitted by law we are not liable for losses arising from decisions taken on the basis of information found on the platform.'] },
      { h: '7. Ending your use', p: ['You can stop using Investraders and delete your account at any time from the app or at www.investraders.net/account-deletion. We may close an account that seriously or repeatedly breaks these terms.'] },
      { h: '8. Changes and contact', p: ['We may update these terms and will notify members of significant changes. Questions: contact@investraders.net.'] },
    ],
  },
  deletion: {
    title: 'Delete your Investraders account',
    updated: 'Applies to the Investraders website and Android app',
    intro: 'You can permanently delete your Investraders account and the data linked to it at any time.',
    sections: [
      {
        h: 'How to delete your account',
        list: [
          'In the app or on the website: open the menu, then Settings & privacy, then Delete account, and confirm.',
          'On this page: sign in, then use the button below.',
          'By email: if you can no longer sign in, write to contact@investraders.net from the address of your account. We will delete the account and confirm by email within 30 days.',
        ],
      },
      {
        h: 'What is deleted',
        list: [
          'Your profile, photo and matching preferences, and your sign-in account.',
          'Your posts, comments, stories and circle answers, and the files you uploaded.',
          'Your private messages and notifications.',
          'Your connections, invitations, introduction requests, reports and blocks.',
          'Investment projects and investor or fund listings you created, and the interest you expressed in projects.',
          'Your event and training registrations.',
        ],
      },
      {
        h: 'What is kept',
        list: [
          'Circles you created that other members still use are handed to one of their moderators.',
          'A minimal record that an account was deleted (an internal identifier, without your name or contact details), for security and audit.',
          'Copies in encrypted backups, for a limited period until they are overwritten.',
        ],
        p: ['Deletion is immediate and cannot be undone.'],
      },
    ],
  },
  common: { privacy: 'Privacy policy', terms: 'Terms of use', deletion: 'Account deletion', contact: 'Contact' },
};

const fr = {
  privacy: {
    title: 'Politique de confidentialité',
    updated: 'Dernière mise à jour : 11 décembre 2026',
    intro: 'Cette politique explique quelles données personnelles Investraders collecte, pourquoi, qui peut les voir, et comment y accéder ou les supprimer. Elle s’applique au site www.investraders.net et à l’application Android Investraders, qui affiche le même service.',
    sections: [
      { h: '1. Qui sommes-nous', p: ['Investraders exploite une plateforme en ligne qui met en relation innovateurs, entreprises et porteurs de projets avec des investisseurs et des institutions, en Tunisie et au-delà. Pour toute question sur vos données, écrivez à contact@investraders.net.'] },
      {
        h: '2. Données collectées',
        list: [
          'Compte : votre nom, votre adresse e-mail et votre mot de passe (conservé uniquement sous forme chiffrée par notre prestataire d’authentification). Si vous vous connectez avec Google, nous recevons de Google votre nom, votre adresse e-mail et votre photo de profil.',
          'Profil : ce que vous choisissez d’ajouter — photo, image de couverture, titre, biographie, localisation, type de membre (innovateur, investisseur…), langue et préférences de mise en relation.',
          'Contenus que vous partagez : publications, commentaires, réactions, stories, questions et réponses dans les cercles, sondages, ainsi que les photos, vidéos et documents que vous envoyez.',
          'Les messages privés que vous échangez avec d’autres membres.',
          'Informations professionnelles : projets d’investissement et fiches d’investisseurs ou de fonds que vous publiez (y compris l’e-mail et le téléphone de contact saisis), demandes de mise en relation et marques d’intérêt.',
          'Inscriptions : inscriptions aux événements (nom, e-mail, téléphone, entreprise, fonction, secteur, photo) et aux formations (nom, e-mail, téléphone, entreprise).',
          'Sécurité : les signalements que vous envoyez et les membres que vous bloquez.',
          'Technique : statistiques de visite anonymes et agrégées (Vercel Web Analytics, sans cookie ni suivi d’un site à l’autre), et réglages enregistrés sur votre appareil (session de connexion, langue, thème).',
        ],
        p: ['Nous ne collectons ni votre position précise, ni vos contacts, ni aucune donnée de paiement. L’application n’accède à votre appareil photo ou à vos fichiers que lorsque vous choisissez une photo, une vidéo ou un document à envoyer.'],
      },
      {
        h: '3. Utilisation',
        list: [
          'Fournir le service : votre compte, le fil d’actualité, les cercles, la messagerie, les notifications et l’annuaire d’investissement.',
          'Mise en relation : classer investisseurs, fonds, projets et membres selon ce que vous recherchez, à partir de votre profil, de vos publications et des préférences enregistrées. Chaque score indique les critères qui le composent.',
          'Statistiques de la plateforme : les publications, commentaires et réponses dans les cercles sont analysés automatiquement (thèmes et tonalité) pour produire des indicateurs agrégés affichés dans des tableaux de bord. Cette analyse ne conduit à aucune décision produisant des effets juridiques à votre égard.',
          'Fonctions assistées par IA : quelques fonctions envoient le texte concerné à un prestataire d’IA (Groq) via notre serveur pour produire une réponse. Ce texte n’est pas utilisé pour vous identifier.',
          'Sécurité et modération : traiter les signalements, faire respecter nos conditions et protéger les membres.',
          'E-mails de service : confirmation de compte, réinitialisation du mot de passe et avis importants.',
        ],
        p: ['Nous ne vendons pas vos données et ne les utilisons pas à des fins publicitaires.'],
      },
      {
        h: '4. Qui peut voir vos données',
        list: [
          'Votre profil et vos publications publiques sont visibles par les membres connectés.',
          'Les projets d’investissement et fiches d’investisseurs que vous publiez sont publics sur le web, y compris pour les moteurs de recherche.',
          'Les contenus publiés dans un cercle sont visibles selon le réglage de confidentialité de ce cercle.',
          'Les messages privés ne sont visibles que par les deux participants — pas même par nos administrateurs.',
          'Nos administrateurs voient les signalements et les informations nécessaires à la modération.',
        ],
      },
      {
        h: '5. Prestataires',
        p: ['Nous faisons appel à des prestataires qui traitent les données pour notre compte, uniquement pour faire fonctionner le service : Supabase (base de données, authentification et stockage de fichiers), Vercel (hébergement du site et statistiques anonymes), Groq (traitement de texte par IA pour certaines fonctions) et Google (uniquement si vous choisissez de vous connecter avec Google). Ces prestataires peuvent traiter des données hors de Tunisie, notamment dans l’Union européenne et aux États-Unis.'],
      },
      {
        h: '6. Durée de conservation',
        p: [
          'Nous conservons vos données tant que votre compte existe. Lorsque vous supprimez votre compte, votre profil, vos contenus, vos messages, vos inscriptions et vos fiches sont supprimés immédiatement et définitivement. Des copies peuvent subsister dans des sauvegardes chiffrées pendant une durée limitée, jusqu’à leur remplacement.',
          'Nous conservons une trace minimale de la suppression d’un compte (un identifiant interne, sans nom ni coordonnées) à des fins de sécurité et d’audit.',
        ],
      },
      {
        h: '7. Vos droits',
        list: [
          'Consulter et corriger vos données à tout moment en modifiant votre profil.',
          'Supprimer votre compte et vos données depuis l’application (Menu → Paramètres et confidentialité → Supprimer le compte) ou sur www.investraders.net/account-deletion.',
          'Poser toute question, ou vous opposer à un usage de vos données, en écrivant à contact@investraders.net.',
        ],
        p: ['Ces droits sont prévus par la loi organique tunisienne n° 2004-63 relative à la protection des données à caractère personnel et, pour les personnes situées dans l’Union européenne, par le RGPD. En Tunisie, vous pouvez également saisir l’Instance Nationale de Protection des Données Personnelles (INPDP).'],
      },
      { h: '8. Sécurité', p: ['Les données circulent sur des connexions chiffrées (HTTPS) et la base de données applique des règles d’accès sur chaque table : chaque membre ne peut lire et modifier que ce qui lui est permis. Aucun système n’est parfaitement sûr ; signalez-nous tout problème à contact@investraders.net.'] },
      { h: '9. Âge', p: ['Investraders est un réseau professionnel destiné aux adultes. Il faut avoir au moins 18 ans pour créer un compte.'] },
      { h: '10. Modifications', p: ['Nous pouvons mettre à jour cette politique. La date en haut de page indique la dernière version, et nous informerons les membres dans l’application de tout changement important.'] },
    ],
  },
  terms: {
    title: 'Conditions d’utilisation',
    updated: 'Dernière mise à jour : 11 décembre 2026',
    intro: 'Ces conditions encadrent votre utilisation d’Investraders sur le web et dans l’application. En créant un compte ou en utilisant le service, vous les acceptez, ainsi que notre politique de confidentialité.',
    sections: [
      { h: '1. Qui peut utiliser Investraders', p: ['Vous devez avoir au moins 18 ans et fournir des informations exactes sur vous et sur l’organisation que vous représentez. Vous êtes responsable de votre compte et de la confidentialité de votre mot de passe.'] },
      { h: '2. Vos contenus', p: ['Vous conservez vos droits sur ce que vous publiez. Vous autorisez Investraders à l’afficher sur la plateforme auprès du public que vous choisissez et à le traiter comme décrit dans la politique de confidentialité. Vous êtes responsable de ce que vous publiez et devez avoir le droit de le partager.'] },
      {
        h: '3. Ce qui est interdit',
        list: [
          'Les contenus illégaux, ou qui encouragent une activité illégale.',
          'Les arnaques, offres d’investissement frauduleuses ou trompeuses, et les fausses affirmations sur des rendements, garanties ou agréments.',
          'Le harcèlement, les menaces, les discours haineux ou discriminatoires.',
          'Les contenus sexuels ou violents.',
          'Le spam, les envois massifs non sollicités et les fausses interactions.',
          'L’usurpation de l’identité d’une personne, d’une entreprise ou d’une institution.',
          'Les logiciels malveillants, les tentatives d’accès à d’autres comptes et la collecte automatisée des données des membres.',
        ],
      },
      {
        h: '4. Signalement, blocage et modération',
        p: ['Vous pouvez signaler toute publication ou tout membre, et bloquer tout membre, depuis l’application. Un membre bloqué ne peut plus vous écrire ni vous envoyer de demande de connexion, et ses contenus vous sont masqués. Nous examinons les signalements et pouvons retirer des contenus, restreindre des fonctions, suspendre ou fermer les comptes qui ne respectent pas ces conditions.'],
      },
      {
        h: '5. Pas de conseil en investissement',
        p: ['Les projets, fiches d’investisseurs, scores de mise en relation, statistiques et publications sont des informations partagées par les membres ou calculées automatiquement. Ils ne constituent ni un conseil financier, juridique ou fiscal, ni une offre d’achat ou de vente de titres. Les fiches ne sont pas vérifiées sauf mention contraire. Investraders n’est pas un intermédiaire financier et ne détient aucun fonds : faites vos propres vérifications avant toute décision.'],
      },
      { h: '6. Notre service', p: ['La plateforme, son design et son logiciel appartiennent à Investraders. Nous pouvons modifier, suspendre ou arrêter des fonctions. Le service est fourni en l’état, sans garantie, et dans la mesure permise par la loi nous ne sommes pas responsables des pertes résultant de décisions prises sur la base d’informations trouvées sur la plateforme.'] },
      { h: '7. Fin de l’utilisation', p: ['Vous pouvez cesser d’utiliser Investraders et supprimer votre compte à tout moment depuis l’application ou sur www.investraders.net/account-deletion. Nous pouvons fermer un compte qui enfreint gravement ou à répétition ces conditions.'] },
      { h: '8. Modifications et contact', p: ['Nous pouvons mettre à jour ces conditions et informerons les membres des changements importants. Questions : contact@investraders.net.'] },
    ],
  },
  deletion: {
    title: 'Supprimer votre compte Investraders',
    updated: 'Concerne le site et l’application Android Investraders',
    intro: 'Vous pouvez supprimer définitivement votre compte Investraders et les données qui y sont liées à tout moment.',
    sections: [
      {
        h: 'Comment supprimer votre compte',
        list: [
          'Dans l’application ou sur le site : ouvrez le menu, puis Paramètres et confidentialité, puis Supprimer le compte, et confirmez.',
          'Sur cette page : connectez-vous, puis utilisez le bouton ci-dessous.',
          'Par e-mail : si vous ne pouvez plus vous connecter, écrivez à contact@investraders.net depuis l’adresse de votre compte. Nous supprimerons le compte et vous le confirmerons par e-mail sous 30 jours.',
        ],
      },
      {
        h: 'Ce qui est supprimé',
        list: [
          'Votre profil, votre photo et vos préférences de mise en relation, ainsi que votre compte de connexion.',
          'Vos publications, commentaires, stories et réponses dans les cercles, et les fichiers que vous avez envoyés.',
          'Vos messages privés et vos notifications.',
          'Vos connexions, invitations, demandes de mise en relation, signalements et blocages.',
          'Les projets d’investissement et fiches d’investisseurs ou de fonds que vous avez créés, et vos marques d’intérêt.',
          'Vos inscriptions aux événements et aux formations.',
        ],
      },
      {
        h: 'Ce qui est conservé',
        list: [
          'Les cercles que vous avez créés et que d’autres membres utilisent encore sont confiés à l’un de leurs modérateurs.',
          'Une trace minimale de la suppression (un identifiant interne, sans nom ni coordonnées), pour la sécurité et l’audit.',
          'Des copies dans des sauvegardes chiffrées, pendant une durée limitée jusqu’à leur remplacement.',
        ],
        p: ['La suppression est immédiate et définitive.'],
      },
    ],
  },
  common: { privacy: 'Politique de confidentialité', terms: 'Conditions d’utilisation', deletion: 'Suppression du compte', contact: 'Contact' },
};

export const LEGAL = { en, fr };

/** English for English readers; French otherwise (French and Arabic interfaces). */
export function legalFor(language) {
  return language === 'en' ? en : fr;
}
