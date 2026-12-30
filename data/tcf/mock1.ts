import type { Mock } from "../../shared/tcf.ts";

// TCF Canada practice exam 1. All questions are original, written in the style
// and difficulty order of the real test (A1 first, C2 last).

export const MOCK_1: Mock = {
  id: "mock-1",
  title: "Practice exam 1",

  listening: [
    // A1
    {
      level: "A1",
      intro: "Écoutez. Une cliente parle au serveur.",
      script: [{ v: "f", t: "Bonjour, je voudrais un café et un croissant, s'il vous plaît." }],
      question: "Que veut la femme ?",
      options: ["Un thé et un gâteau", "Un café et un croissant", "Un jus d'orange", "Un sandwich"],
      answer: 1,
    },
    {
      level: "A1",
      intro: "Écoutez cette annonce dans une gare.",
      script: [{ v: "m", t: "Le train pour Lyon part à dix heures quinze, quai numéro trois." }],
      question: "À quelle heure part le train ?",
      options: ["À 10 h 50", "À 3 h 15", "À 10 h 15", "À 12 h 15"],
      answer: 2,
    },
    {
      level: "A1",
      intro: "Écoutez ces deux personnes.",
      script: [
        { v: "f", t: "Tu habites où ?" },
        { v: "m", t: "J'habite à Montréal, près du parc, avec ma sœur." },
      ],
      question: "Avec qui habite l'homme ?",
      options: ["Avec sa sœur", "Avec ses parents", "Seul", "Avec un ami"],
      answer: 0,
    },
    {
      level: "A1",
      intro: "Écoutez ce message.",
      script: [{ v: "f", t: "Le magasin est fermé le dimanche. Il est ouvert du lundi au samedi, de neuf heures à dix-neuf heures." }],
      question: "Quand le magasin est-il fermé ?",
      options: ["Le lundi", "Le samedi", "Le mercredi", "Le dimanche"],
      answer: 3,
    },
    // A2
    {
      level: "A2",
      intro: "Écoutez ce message sur un répondeur.",
      script: [
        {
          v: "m",
          t: "Bonjour Madame Diallo, c'est le cabinet du docteur Martin. Votre rendez-vous de jeudi est déplacé à vendredi, même heure, quatorze heures. Merci de nous rappeler pour confirmer.",
        },
      ],
      question: "Pourquoi le cabinet appelle-t-il ?",
      options: ["Pour annuler définitivement le rendez-vous", "Pour changer le jour du rendez-vous", "Pour demander un paiement", "Pour donner des résultats d'analyse"],
      answer: 1,
    },
    {
      level: "A2",
      intro: "Écoutez ces deux amis.",
      script: [
        { v: "m", t: "On se retrouve devant le cinéma à vingt heures ?" },
        { v: "f", t: "Plutôt à dix-neuf heures trente. Le film commence à vingt heures et je veux acheter les billets avant." },
      ],
      question: "Pourquoi la femme veut-elle arriver plus tôt ?",
      options: ["Pour dîner", "Pour trouver une place de stationnement", "Pour acheter les billets", "Pour voir un autre film"],
      answer: 2,
    },
    {
      level: "A2",
      intro: "Écoutez cette annonce dans le métro.",
      script: [
        {
          v: "f",
          t: "Mesdames et messieurs, en raison de travaux, la ligne orange ne circule pas entre les stations Berri-UQAM et Lionel-Groulx ce week-end. Des autobus sont mis à votre disposition.",
        },
      ],
      question: "Que propose-t-on aux voyageurs ?",
      options: ["Des autobus", "Des taxis gratuits", "Un remboursement", "Un autre jour de voyage"],
      answer: 0,
    },
    {
      level: "A2",
      intro: "Écoutez ces deux collègues.",
      script: [
        { v: "f", t: "Excuse-moi, je suis en retard. Il y avait beaucoup de neige sur la route." },
        { v: "m", t: "Ce n'est pas grave, la réunion n'a pas encore commencé." },
      ],
      question: "Pourquoi la femme est-elle en retard ?",
      options: ["Elle s'est réveillée tard", "À cause de la neige", "Son autobus est tombé en panne", "Elle a oublié la réunion"],
      answer: 1,
    },
    {
      level: "A2",
      intro: "Écoutez la météo à la radio.",
      script: [
        {
          v: "m",
          t: "Demain, la matinée sera fraîche, avec seulement cinq degrés, mais l'après-midi, le soleil reviendra et les températures monteront jusqu'à dix-huit degrés.",
        },
      ],
      question: "Comment sera l'après-midi de demain ?",
      options: ["Froid et pluvieux", "Neigeux", "Venteux et frais", "Ensoleillé et plus chaud"],
      answer: 3,
    },
    {
      level: "A2",
      intro: "Écoutez cette conversation dans un magasin.",
      script: [
        { v: "m", t: "Bonjour, je voudrais échanger ce pantalon, il est trop petit." },
        { v: "f", t: "Bien sûr. Vous avez le reçu ? Sans reçu, je ne peux pas faire l'échange." },
      ],
      question: "De quoi la vendeuse a-t-elle besoin ?",
      options: ["De la carte d'identité du client", "Du reçu", "D'un autre pantalon", "De l'adresse du client"],
      answer: 1,
    },
    // B1
    {
      level: "B1",
      intro: "Écoutez ce message vocal.",
      script: [
        {
          v: "f",
          t: "Salut Karim, c'est Julie. Je ne pourrai pas venir à la formation de demain matin, mon fils est malade. Est-ce que tu pourrais prendre des notes pour moi et me les envoyer par courriel ? Merci beaucoup !",
        },
      ],
      question: "Que demande Julie à Karim ?",
      options: ["De la remplacer pour la présentation", "De garder son fils", "De lui envoyer ses notes", "D'annuler la formation"],
      answer: 2,
    },
    {
      level: "B1",
      intro: "Écoutez cet extrait d'entretien d'embauche.",
      script: [
        { v: "m", t: "Alors, pourquoi voulez-vous quitter votre emploi actuel ?" },
        { v: "f", t: "J'aime beaucoup mon équipe, mais je fais deux heures de trajet par jour. Votre bureau est à dix minutes de chez moi." },
      ],
      question: "Pourquoi la candidate veut-elle changer d'emploi ?",
      options: ["Son trajet est trop long", "Son salaire est trop bas", "Elle ne s'entend pas avec son équipe", "Elle veut travailler à l'étranger"],
      answer: 0,
    },
    {
      level: "B1",
      intro: "Écoutez cette information à la radio.",
      script: [
        {
          v: "m",
          t: "La bibliothèque municipale lance un nouveau service. À partir du mois prochain, les habitants pourront emprunter non seulement des livres, mais aussi des outils de bricolage et des instruments de musique, gratuitement, avec leur carte d'abonné.",
        },
      ],
      question: "Quelle est la nouveauté ?",
      options: ["La bibliothèque sera ouverte la nuit", "On pourra emprunter d'autres objets que des livres", "La carte d'abonné deviendra payante", "La bibliothèque vendra des instruments"],
      answer: 1,
    },
    {
      level: "B1",
      intro: "Écoutez cette conversation entre une locataire et son propriétaire.",
      script: [
        { v: "f", t: "Le chauffage ne marche plus depuis hier dans mon appartement." },
        { v: "m", t: "Je suis désolé. Le technicien ne peut pas venir avant jeudi, mais je vais vous apporter un radiateur électrique ce soir." },
      ],
      question: "Qu'est-ce que le propriétaire va faire ce soir ?",
      options: ["Réparer le chauffage lui-même", "Appeler un autre technicien", "Baisser le loyer", "Apporter un radiateur"],
      answer: 3,
    },
    {
      level: "B1",
      intro: "Écoutez cette annonce à l'université.",
      script: [
        {
          v: "f",
          t: "Les étudiants étrangers qui souhaitent travailler pendant leurs études doivent d'abord vérifier les conditions de leur permis d'études. Une séance d'information aura lieu mardi à midi, salle 204. L'inscription n'est pas obligatoire.",
        },
      ],
      question: "Que doivent faire les étudiants pour assister à la séance ?",
      options: ["S'inscrire en ligne", "Rien de particulier : il n'est pas nécessaire de s'inscrire", "Apporter leur permis de travail", "Payer des frais"],
      answer: 1,
    },
    {
      level: "B1",
      intro: "Écoutez ces deux amis.",
      script: [
        { v: "m", t: "Tu as aimé le restaurant hier ?" },
        {
          v: "f",
          t: "La nourriture était délicieuse, honnêtement. Par contre, on a attendu presque une heure avant d'être servis, et le serveur ne s'est même pas excusé.",
        },
      ],
      question: "Qu'est-ce que la femme reproche au restaurant ?",
      options: ["La qualité des plats", "Les prix trop élevés", "Le bruit", "La lenteur du service"],
      answer: 3,
    },
    {
      level: "B1",
      intro: "Écoutez cette publicité.",
      script: [
        {
          v: "m",
          t: "Vous déménagez ? Avec DéménaPlus, réservez votre camion en ligne en trois clics. Et ce mois-ci, pour toute location de plus de deux jours, les boîtes de carton vous sont offertes !",
        },
      ],
      question: "Quel avantage est proposé ce mois-ci ?",
      options: ["Une réduction de moitié sur le camion", "Des boîtes gratuites pour une location de plus de deux jours", "Un chauffeur gratuit", "La livraison du camion à domicile"],
      answer: 1,
    },
    {
      level: "B1",
      intro: "Écoutez ces deux collègues.",
      script: [
        { v: "f", t: "Tu as lu le courriel de la directrice ? À partir de lundi, on pourra travailler de la maison deux jours par semaine." },
        { v: "m", t: "Oui, mais il faut choisir les jours avec son chef d'équipe, et le mercredi, tout le monde doit être au bureau." },
      ],
      question: "Quelle condition l'homme mentionne-t-il ?",
      options: [
        "Il faut demander l'accord de la directrice chaque semaine",
        "Le télétravail est réservé aux chefs d'équipe",
        "Le mercredi, tout le monde doit être au bureau",
        "Il faut travailler de la maison le lundi",
      ],
      answer: 2,
    },
    {
      level: "B1",
      intro: "Écoutez ce reportage.",
      script: [
        {
          v: "f",
          t: "De plus en plus de familles québécoises choisissent de passer leurs vacances dans la province plutôt qu'à l'étranger. Selon une enquête récente, elles citent surtout le prix des billets d'avion, mais aussi l'envie de découvrir les parcs nationaux.",
        },
      ],
      question: "Quelle est la principale raison citée par les familles ?",
      options: ["Le prix des billets d'avion", "La peur de voyager", "Le manque de temps", "Le mauvais temps à l'étranger"],
      answer: 0,
    },
    // B2
    {
      level: "B2",
      intro: "Écoutez cette chronique.",
      script: [
        {
          v: "m",
          t: "On a longtemps cru que le télétravail allait vider les centres-villes. Or, ce que l'on observe aujourd'hui, c'est plutôt une transformation : les bureaux se vident en partie, certes, mais les commerces de proximité des quartiers résidentiels, eux, connaissent un regain d'activité.",
        },
      ],
      question: "Selon le chroniqueur, quel est l'effet du télétravail ?",
      options: [
        "Les centres-villes sont complètement abandonnés",
        "L'activité se déplace vers les quartiers résidentiels",
        "Les commerces de proximité ferment",
        "Les bureaux sont plus fréquentés qu'avant",
      ],
      answer: 1,
    },
    {
      level: "B2",
      intro: "Écoutez cet extrait d'entrevue.",
      script: [
        { v: "f", t: "Vous avez ouvert votre entreprise il y a trois ans. Quel a été le plus grand défi ?" },
        {
          v: "m",
          t: "Contrairement à ce qu'on pourrait penser, ce n'est pas l'argent. Trouver du financement a été relativement facile. Le vrai défi, ça a été de recruter, et surtout de garder des employés qualifiés, dans un marché où tout le monde se les arrache.",
        },
      ],
      question: "Quel a été le principal défi de l'entrepreneur ?",
      options: ["Obtenir un financement", "Trouver des clients", "Garder du personnel qualifié", "Comprendre la réglementation"],
      answer: 2,
    },
    {
      level: "B2",
      intro: "Écoutez cette information locale.",
      script: [
        {
          v: "f",
          t: "Le conseil municipal a adopté hier soir un règlement qui interdira, dès l'an prochain, les sacs de plastique à usage unique dans tous les commerces de la ville. Les commerçants qui ne respecteront pas cette règle s'exposeront à des amendes, mais la mairie prévoit d'abord une période de sensibilisation de six mois.",
        },
      ],
      question: "Que se passera-t-il pendant les six premiers mois ?",
      options: [
        "Les amendes seront doublées",
        "Les sacs seront vendus plus cher",
        "Le règlement sera soumis à un référendum",
        "Les commerçants seront informés avant d'être sanctionnés",
      ],
      answer: 3,
    },
    {
      level: "B2",
      intro: "Écoutez ces deux parents.",
      script: [
        { v: "m", t: "Moi, je trouve que les devoirs à la maison ne servent pas à grand-chose au primaire." },
        {
          v: "f",
          t: "Je ne suis pas tout à fait d'accord. Ce n'est pas tant la quantité qui compte que la régularité : dix minutes de lecture chaque soir, c'est utile. Ce qui pose problème, ce sont les devoirs que les parents finissent par faire à la place des enfants.",
        },
      ],
      question: "Quelle est la position de la femme ?",
      options: [
        "Des devoirs courts et réguliers sont utiles",
        "Elle est contre tous les devoirs",
        "Les parents devraient aider davantage",
        "Il faudrait donner plus de devoirs",
      ],
      answer: 0,
    },
    {
      level: "B2",
      intro: "Écoutez cette information scientifique.",
      script: [
        {
          v: "m",
          t: "Des chercheurs ont suivi pendant dix ans deux mille personnes âgées. Leur conclusion : ce n'est pas l'activité physique intense qui protège le mieux la mémoire, mais la combinaison d'une activité modérée, comme la marche, et d'une vie sociale riche.",
        },
      ],
      question: "Selon l'étude, qu'est-ce qui protège le mieux la mémoire ?",
      options: ["Le sport intensif", "Une alimentation équilibrée", "La marche associée à une vie sociale riche", "Les jeux de mémoire"],
      answer: 2,
    },
    {
      level: "B2",
      intro: "Écoutez cette conversation au travail.",
      script: [
        { v: "f", t: "Votre période d'essai se termine à la fin du mois. Globalement, nous sommes satisfaits de votre travail." },
        { v: "m", t: "Merci. Est-ce qu'il y a des points que je devrais améliorer ?" },
        {
          v: "f",
          t: "Peut-être la communication avec les autres services. Vous avez tendance à régler les problèmes seul, sans prévenir personne. C'est efficace, mais ça crée parfois des malentendus.",
        },
      ],
      question: "Que reproche-t-on à l'employé ?",
      options: ["Son manque d'efficacité", "Ses retards fréquents", "Son attitude envers les clients", "Son manque de communication avec les autres services"],
      answer: 3,
    },
    {
      level: "B2",
      intro: "Écoutez cette annonce.",
      script: [
        {
          v: "f",
          t: "Le ministère annonce un nouveau programme destiné à attirer des infirmières et des ouvriers du bâtiment dans les régions éloignées. Les candidats retenus recevront une aide au logement pendant leur première année, à condition de s'engager à rester au moins trois ans dans la région.",
        },
      ],
      question: "À quelle condition les candidats reçoivent-ils l'aide au logement ?",
      options: ["Avoir déjà un emploi dans la région", "S'engager à rester au moins trois ans", "Parler couramment anglais", "Acheter une maison"],
      answer: 1,
    },
    {
      level: "B2",
      intro: "Écoutez cet extrait d'entrevue avec une romancière.",
      script: [
        { v: "m", t: "Votre dernier roman se passe entièrement dans un autobus. Pourquoi ce choix ?" },
        {
          v: "f",
          t: "Parce que l'autobus est l'un des rares endroits où des gens qui ne se seraient jamais rencontrés sont obligés de partager le même espace. C'est un concentré de la société, avec ses tensions et ses moments de solidarité inattendus.",
        },
      ],
      question: "Pourquoi la romancière a-t-elle choisi un autobus ?",
      options: [
        "Parce que c'est un lieu où se croisent des gens très différents",
        "Parce qu'elle prend souvent l'autobus",
        "Pour critiquer les transports en commun",
        "Parce que l'histoire est autobiographique",
      ],
      answer: 0,
    },
    {
      level: "B2",
      intro: "Écoutez ce conseil financier.",
      script: [
        {
          v: "m",
          t: "Avant d'acheter votre première maison, ne regardez pas seulement le prix affiché. Les taxes municipales, les frais de notaire et l'entretien peuvent représenter plusieurs milliers de dollars par an. Mon conseil : gardez toujours une réserve équivalente à trois mois de dépenses.",
        },
      ],
      question: "Que recommande le conseiller ?",
      options: ["Acheter le plus vite possible", "Négocier le prix avec le vendeur", "Éviter les frais de notaire", "Garder une épargne de précaution"],
      answer: 3,
    },
    {
      level: "B2",
      intro: "Écoutez ces deux collègues.",
      script: [
        { v: "f", t: "Le client a refusé notre proposition." },
        { v: "m", t: "Pourquoi ? À cause du prix ?" },
        {
          v: "f",
          t: "Non, justement, le prix lui convenait. C'est le délai de livraison qui pose problème : il lui faut le matériel en six semaines, et nous en proposions dix.",
        },
      ],
      question: "Pourquoi le client a-t-il refusé ?",
      options: ["Le prix était trop élevé", "Le matériel ne correspondait pas à ses besoins", "Le délai de livraison était trop long", "Il a choisi un concurrent moins cher"],
      answer: 2,
    },
    // C1
    {
      level: "C1",
      intro: "Écoutez cette intervention lors d'un débat.",
      script: [
        {
          v: "f",
          t: "Si l'intelligence artificielle suscite autant d'inquiétudes, c'est moins en raison de ses capacités réelles qu'à cause de l'opacité qui entoure son fonctionnement. Les citoyens ne rejettent pas la technologie en tant que telle ; ils réclament surtout de savoir qui en assume la responsabilité lorsqu'une décision automatisée leur porte préjudice.",
        },
      ],
      question: "Selon l'intervenante, qu'est-ce qui inquiète surtout les citoyens ?",
      options: [
        "Les capacités excessives de l'intelligence artificielle",
        "Le manque de transparence et de responsabilité",
        "La disparition de certains métiers",
        "Le coût de ces technologies",
      ],
      answer: 1,
    },
    {
      level: "C1",
      intro: "Écoutez cet extrait de conférence.",
      script: [
        {
          v: "m",
          t: "On présente souvent l'embourgeoisement des quartiers comme un phénomène purement économique. C'est oublier qu'il commence fréquemment par des initiatives culturelles : des artistes s'installent dans un quartier délaissé parce que les loyers y sont bas, le quartier devient attractif, et ce sont finalement ces mêmes artistes qui ne peuvent plus s'y loger.",
        },
      ],
      question: "Quel paradoxe l'intervenant souligne-t-il ?",
      options: [
        "Les artistes refusent de vivre dans les quartiers pauvres",
        "Les loyers baissent quand un quartier devient attractif",
        "La culture freine le développement économique",
        "Les artistes contribuent à un processus qui finit par les exclure",
      ],
      answer: 3,
    },
    {
      level: "C1",
      intro: "Écoutez cet extrait d'entrevue politique.",
      script: [
        { v: "f", t: "Certains vous accusent de défendre une écologie punitive." },
        {
          v: "m",
          t: "Je récuse ce terme. Ce qui est punitif, c'est de laisser les ménages les plus modestes subir de plein fouet la hausse des prix de l'énergie, faute d'avoir investi à temps dans l'isolation des logements. Je ne demande pas aux gens de se priver ; je demande à l'État de faire sa part.",
        },
      ],
      question: "Comment l'homme répond-il à l'accusation ?",
      options: [
        "Il retourne l'argument en dénonçant l'inaction de l'État",
        "Il reconnaît que ses mesures sont sévères mais nécessaires",
        "Il propose de réduire la consommation des ménages",
        "Il évite de répondre à la question",
      ],
      answer: 0,
    },
    {
      level: "C1",
      intro: "Écoutez cette spécialiste.",
      script: [
        {
          v: "f",
          t: "Le bilinguisme précoce a longtemps été soupçonné de retarder l'acquisition du langage. Les travaux récents nuancent fortement cette idée : si certains enfants bilingues disposent, à un âge donné, d'un vocabulaire moins étendu dans chacune de leurs langues, leur vocabulaire total, toutes langues confondues, est équivalent, voire supérieur, à celui des enfants monolingues.",
        },
      ],
      question: "Que montrent les travaux récents ?",
      options: [
        "Le bilinguisme retarde nettement l'acquisition du langage",
        "Il faut attendre six ans pour apprendre une deuxième langue",
        "Les enfants bilingues ont un vocabulaire global comparable ou plus riche",
        "Les enfants bilingues confondent leurs langues",
      ],
      answer: 2,
    },
    {
      level: "C1",
      intro: "Écoutez cette analyse économique.",
      script: [
        {
          v: "m",
          t: "Les entreprises qui affichent des engagements environnementaux ambitieux sans modifier en profondeur leurs pratiques s'exposent désormais à un double risque : juridique, puisque plusieurs pays sanctionnent l'écoblanchiment, mais aussi réputationnel, car les consommateurs, mieux informés, pardonnent de moins en moins l'écart entre le discours et les actes.",
        },
      ],
      question: "De quoi parle principalement l'intervenant ?",
      options: [
        "Des avantages fiscaux des entreprises écologiques",
        "Des risques que courent les entreprises qui pratiquent l'écoblanchiment",
        "De la difficulté de mesurer l'impact environnemental",
        "De la baisse de la consommation",
      ],
      answer: 1,
    },
    {
      level: "C1",
      intro: "Écoutez ces deux personnes parler d'une réforme.",
      script: [
        { v: "f", t: "Tu ne trouves pas que la réforme va dans le bon sens ?" },
        {
          v: "m",
          t: "Sur le principe, si. Mais une réforme, ça se juge à ses moyens, pas à ses intentions. Or, on annonce davantage de services sans un sou de plus dans le budget. Je crains qu'on demande au personnel de faire plus avec moins, et ça, on sait comment ça se termine.",
        },
      ],
      question: "Quelle est l'opinion de l'homme sur la réforme ?",
      options: ["Il la rejette totalement", "Il l'approuve sans réserve", "Il pense qu'elle coûte trop cher", "Il approuve ses objectifs mais doute de ses moyens"],
      answer: 3,
    },
    // C2
    {
      level: "C2",
      intro: "Écoutez cet extrait d'essai lu à la radio.",
      script: [
        {
          v: "f",
          t: "Il serait naïf de croire que la multiplication des sources d'information garantit, à elle seule, un débat public plus éclairé. L'abondance, paradoxalement, favorise le repli : submergé, chacun tend à privilégier les contenus qui confortent ses convictions, si bien que la diversité de l'offre coexiste avec une homogénéité croissante de ce que chacun consomme effectivement.",
        },
      ],
      question: "Quelle thèse l'intervenante défend-elle ?",
      options: [
        "La diversité de l'information enrichit automatiquement le débat",
        "L'abondance d'information peut enfermer chacun dans ses opinions",
        "Les médias traditionnels ont perdu toute influence",
        "Il faut limiter le nombre de sources d'information",
      ],
      answer: 1,
    },
    {
      level: "C2",
      intro: "Écoutez cette déclaration.",
      script: [
        {
          v: "m",
          t: "Que l'on ne s'y trompe pas : à force d'invoquer le pragmatisme, on finit par ériger le renoncement en vertu. Le réalisme, tel qu'on le brandit aujourd'hui, n'est souvent que le nom poli de l'absence d'ambition.",
        },
      ],
      question: "Quel est le sens de cette déclaration ?",
      options: [
        "C'est un éloge du pragmatisme en politique",
        "C'est un appel à plus de prudence",
        "C'est une critique du réalisme utilisé comme excuse pour ne pas agir",
        "C'est une analyse neutre des politiques publiques",
      ],
      answer: 2,
    },
    {
      level: "C2",
      intro: "Écoutez cette traductrice.",
      script: [
        {
          v: "f",
          t: "La traduction n'est jamais un simple transfert de sens d'une langue à l'autre. Traduire, c'est arbitrer en permanence entre la fidélité à la lettre et la fidélité à l'effet produit sur le lecteur ; et toute traduction, si réussie soit-elle, porte la trace de ces renoncements.",
        },
      ],
      question: "Selon l'intervenante, qu'implique toute traduction ?",
      options: [
        "Une transposition exacte du sens",
        "La priorité absolue au sens littéral",
        "L'effacement total du traducteur",
        "Des choix qui entraînent nécessairement des pertes",
      ],
      answer: 3,
    },
    {
      level: "C2",
      intro: "Écoutez ce juriste.",
      script: [
        {
          v: "m",
          t: "Le droit à l'oubli numérique se heurte à une contradiction de fond : pour qu'une information soit effacée, il faut d'abord qu'elle soit identifiée, répertoriée, donc en quelque sorte réaffirmée. Protéger la mémoire des individus exige ainsi de manipuler précisément ce que l'on prétend faire disparaître.",
        },
      ],
      question: "Quelle contradiction l'intervenant relève-t-il ?",
      options: [
        "Pour effacer une information, il faut d'abord la repérer et la traiter",
        "Le droit à l'oubli coûte trop cher aux entreprises",
        "Les individus refusent de faire valoir leurs droits",
        "Internet ne conserve aucune information durablement",
      ],
      answer: 0,
    },
  ],

  reading: [
    // A1
    {
      level: "A1",
      text: "BOULANGERIE DU COIN\nOuvert tous les jours de 7 h à 19 h.\nFermé le mardi.",
      question: "Quel jour la boulangerie est-elle fermée ?",
      options: ["Le lundi", "Le mardi", "Le dimanche", "Le samedi"],
      answer: 1,
    },
    {
      level: "A1",
      text: "Salut Paul,\nJe suis chez le médecin. Je rentre à 18 h. Il y a du poulet dans le frigo.\nBisous,\nMaman",
      question: "Où est la mère ?",
      options: ["Au travail", "Au supermarché", "Chez le médecin", "À la maison"],
      answer: 2,
    },
    {
      level: "A1",
      text: "À LOUER : appartement 4 ½, centre-ville, 2e étage, 950 $ par mois. Animaux interdits.\nTél. : 514 555-0182",
      question: "Qu'est-ce qui est interdit dans l'appartement ?",
      options: ["Les animaux", "Les enfants", "Les vélos", "La musique"],
      answer: 0,
    },
    {
      level: "A1",
      text: "Cours de natation pour enfants de 6 à 10 ans\nLe samedi à 10 h – piscine municipale\nPrix : 40 $ pour 8 cours",
      question: "Pour qui sont ces cours ?",
      options: ["Pour les adultes", "Pour les bébés", "Pour les adolescents", "Pour les enfants de 6 à 10 ans"],
      answer: 3,
    },
    // A2
    {
      level: "A2",
      text: "Bonjour Madame Lefebvre,\nNous vous informons que votre commande n° 4581 a été expédiée aujourd'hui. Vous la recevrez dans un délai de 3 à 5 jours ouvrables. Pour suivre votre colis, cliquez sur le lien ci-dessous.\nCordialement,\nLe service à la clientèle",
      question: "Quel est le but de ce message ?",
      options: ["Annuler une commande", "Informer de l'envoi d'une commande", "Demander un paiement", "Proposer une promotion"],
      answer: 1,
    },
    {
      level: "A2",
      text: "Avis aux résidents\nL'eau sera coupée dans l'immeuble le jeudi 14 mars de 9 h à 13 h pour des travaux de plomberie. Nous vous conseillons de faire une réserve d'eau la veille. Merci de votre compréhension.\nLa gestion",
      question: "Que conseille la gestion ?",
      options: ["De quitter l'immeuble", "D'appeler un plombier", "De garder de l'eau la veille", "De fermer les fenêtres"],
      answer: 2,
    },
    {
      level: "A2",
      text: "Nouveau ! Le marché fermier de Saint-Jean est maintenant ouvert le mercredi soir, de 16 h à 20 h, en plus du samedi matin. Fruits, légumes, fromages et pain de producteurs locaux.",
      question: "Quelle est la nouveauté ?",
      options: ["Le marché est ouvert un deuxième jour", "Le marché a changé d'adresse", "Le marché vend des vêtements", "Le marché ferme le samedi"],
      answer: 0,
    },
    {
      level: "A2",
      text: "Coucou Inès !\nMerci pour ton invitation à ton anniversaire samedi. Malheureusement, je travaille ce jour-là jusqu'à 22 h. Est-ce qu'on peut se voir dimanche pour un brunch ? Je t'apporterai ton cadeau !\nLéa",
      question: "Que propose Léa ?",
      options: ["D'aller à la fête après le travail", "D'envoyer le cadeau par la poste", "De changer la date de la fête", "De se voir le dimanche"],
      answer: 3,
    },
    {
      level: "A2",
      text: "Café Montagne recherche un serveur ou une serveuse à temps partiel (20 h par semaine), soirs et fins de semaine. Expérience non requise, formation offerte. Bilinguisme français-anglais obligatoire. Envoyez votre CV à emplois@cafemontagne.ca",
      question: "Quelle condition est obligatoire ?",
      options: ["Avoir de l'expérience", "Travailler à temps plein", "Parler français et anglais", "Avoir une voiture"],
      answer: 2,
    },
    {
      level: "A2",
      text: "Bibliothèque : vous pouvez emprunter jusqu'à 10 documents pour 3 semaines. Les retards coûtent 0,25 $ par jour et par document. Vous pouvez renouveler vos prêts en ligne, sauf si un autre abonné a réservé le document.",
      question: "Quand est-il impossible de renouveler un prêt ?",
      options: ["Quand quelqu'un d'autre a réservé le document", "Après 10 documents", "Pendant la fin de semaine", "Quand on a payé un retard"],
      answer: 0,
    },
    // B1
    {
      level: "B1",
      text: "Depuis septembre, l'école primaire des Érables interdit les téléphones cellulaires pendant les récréations. Selon la directrice, les enfants jouent davantage ensemble et les conflits ont diminué. Certains parents regrettent toutefois de ne plus pouvoir joindre leurs enfants pendant la journée.",
      question: "Quel inconvénient certains parents mentionnent-ils ?",
      options: ["Les enfants se disputent plus", "Ils ne peuvent plus contacter leurs enfants pendant la journée", "Les récréations sont plus courtes", "Les enfants jouent moins"],
      answer: 1,
    },
    {
      level: "B1",
      text: "Bonjour à tous,\nÀ la suite du déménagement de nos bureaux, la réunion d'équipe du lundi aura désormais lieu à 9 h 30 au lieu de 9 h, dans la salle B du 4e étage. Les personnes en télétravail pourront toujours se connecter par visioconférence. Merci de mettre à jour vos agendas.\nSophie",
      question: "Qu'est-ce qui change pour la réunion ?",
      options: ["L'heure et le lieu", "Le jour et la salle", "Elle aura lieu uniquement en ligne", "Elle est supprimée"],
      answer: 0,
    },
    {
      level: "B1",
      text: "Conseils pour votre premier hiver au Canada : habillez-vous en plusieurs couches plutôt qu'avec un seul gros manteau, protégez vos mains et votre visage, et vérifiez la météo avant de sortir : le refroidissement éolien peut rendre la température ressentie beaucoup plus basse que la température réelle.",
      question: "Pourquoi faut-il vérifier la météo ?",
      options: [
        "Parce que les magasins ferment quand il fait froid",
        "Pour savoir s'il va pleuvoir",
        "Parce que le vent peut faire paraître la température bien plus froide",
        "Parce que les transports sont gratuits l'hiver",
      ],
      answer: 2,
    },
    {
      level: "B1",
      text: "Le centre communautaire offre des ateliers de conversation française gratuits aux nouveaux arrivants, tous les jeudis de 18 h à 20 h. Les ateliers sont animés par des bénévoles. Pour participer, il suffit de présenter une preuve de résidence dans le quartier. Les enfants sont les bienvenus : une halte-garderie est prévue.",
      question: "Que faut-il pour participer ?",
      options: ["Payer une inscription", "Avoir un niveau avancé", "Venir sans enfants", "Prouver qu'on habite le quartier"],
      answer: 3,
    },
    {
      level: "B1",
      text: "Courrier des lecteurs\nJe vais au travail à vélo depuis cinq ans. La ville a construit de nouvelles pistes cyclables, et c'est une bonne chose. Mais elles s'arrêtent souvent brusquement, et on se retrouve au milieu des voitures. Avant d'en construire de nouvelles, il faudrait relier celles qui existent.",
      question: "Que demande l'auteur de la lettre ?",
      options: ["Construire plus de pistes cyclables", "Relier les pistes qui existent déjà", "Interdire les voitures au centre-ville", "Rendre le vélo obligatoire"],
      answer: 1,
    },
    {
      level: "B1",
      text: "Offre spéciale : 3 mois de cinéma illimité pour 45 $. Valable du lundi au jeudi seulement. Non valable pour les films en 3D et les avant-premières. Carte strictement personnelle.",
      question: "Quelle affirmation est vraie ?",
      options: ["On peut voir des films le samedi avec cette carte", "On peut prêter sa carte à un ami", "Les films en 3D ne sont pas inclus", "L'abonnement dure un an"],
      answer: 2,
    },
    {
      level: "B1",
      text: "Chaque année, une grande quantité de nourriture est jetée par les épiceries et les restaurants. Pour réduire ce gaspillage, une application permet désormais à ces commerces de vendre à petit prix, en fin de journée, les produits qu'ils n'ont pas vendus. Les utilisateurs réservent un panier surprise et vont le chercher sur place.",
      question: "Comment fonctionne l'application ?",
      options: ["Elle permet d'acheter à bas prix des produits invendus", "Elle livre des repas à domicile", "Elle donne des recettes avec les restes", "Elle compte les calories"],
      answer: 0,
    },
    {
      level: "B1",
      text: "Madame, Monsieur,\nJ'ai acheté un aspirateur dans votre magasin le 3 février. Il a cessé de fonctionner après deux semaines. Il est encore sous garantie, mais votre service après-vente me demande de payer les frais d'envoi chez le fabricant. Je trouve cela inacceptable et je vous demande de remplacer l'appareil.\nCordialement,\nM. Ndiaye",
      question: "Que demande M. Ndiaye ?",
      options: ["Le remboursement des frais d'envoi seulement", "Une réparation payante", "Une prolongation de la garantie", "Le remplacement de son aspirateur"],
      answer: 3,
    },
    {
      level: "B1",
      text: "Le covoiturage connaît un succès grandissant chez les étudiants. Il permet de partager les frais d'essence et de stationnement, mais aussi de rencontrer d'autres personnes. Les plateformes recommandent cependant de toujours vérifier les évaluations du conducteur avant de réserver.",
      question: "Que recommandent les plateformes ?",
      options: ["De voyager seulement entre amis", "De consulter les avis sur le conducteur", "De payer en argent comptant", "De réserver le jour même"],
      answer: 1,
    },
    // B2
    {
      level: "B2",
      text: "Le marché locatif connaît une tension sans précédent dans plusieurs grandes villes. Si la construction de logements neufs a repris, elle concerne surtout des condos haut de gamme, peu accessibles aux familles. Les associations de locataires réclament donc que les nouveaux projets comprennent une part obligatoire de logements abordables.",
      question: "Que demandent les associations de locataires ?",
      options: [
        "L'arrêt de toute nouvelle construction",
        "La baisse des taxes pour les propriétaires",
        "Une proportion obligatoire de logements abordables dans les nouveaux projets",
        "La construction de condos seulement",
      ],
      answer: 2,
    },
    {
      level: "B2",
      text: "Contrairement à une idée reçue, faire plusieurs choses à la fois ne nous rend pas plus productifs. Le cerveau ne traite pas vraiment plusieurs tâches en même temps : il passe rapidement de l'une à l'autre, et chaque changement a un coût en attention. Résultat : on fait plus d'erreurs et l'on met finalement plus de temps à tout accomplir.",
      question: "Selon le texte, que se passe-t-il quand on fait plusieurs choses à la fois ?",
      options: ["On travaille plus vite", "Le cerveau traite tout en même temps", "On perd en efficacité et en précision", "On mémorise mieux"],
      answer: 2,
    },
    {
      level: "B2",
      text: "On reproche souvent aux jeunes de ne plus lire. Les chiffres racontent pourtant une autre histoire : les ventes de romans destinés aux adolescents sont très élevées, portées notamment par les recommandations sur les réseaux sociaux. Ce qui a changé, c'est moins le goût de la lecture que la manière dont les lecteurs découvrent les livres.",
      question: "Quelle est l'idée principale du texte ?",
      options: [
        "Les jeunes lisent de moins en moins",
        "Les réseaux sociaux détournent les jeunes des livres",
        "Les romans pour adolescents sont de moins bonne qualité",
        "Les jeunes lisent toujours, mais découvrent les livres autrement",
      ],
      answer: 3,
    },
    {
      level: "B2",
      text: "Règlement de l'immeuble – Article 12\nTout locataire qui souhaite sous-louer son logement doit obtenir l'accord écrit du propriétaire. Celui-ci ne peut refuser sans motif sérieux. En l'absence de réponse dans un délai de quinze jours, l'accord est considéré comme donné.",
      question: "Que se passe-t-il si le propriétaire ne répond pas dans les quinze jours ?",
      options: ["La sous-location est interdite", "La sous-location est considérée comme acceptée", "Le locataire doit refaire sa demande", "Le locataire doit payer une pénalité"],
      answer: 1,
    },
    {
      level: "B2",
      text: "Le manque de sommeil chronique ne se traduit pas seulement par de la fatigue. Les études l'associent à un risque accru de maladies cardiovasculaires, de diabète et de dépression. Les spécialistes insistent toutefois sur un point : la régularité des heures de coucher compte presque autant que la durée totale du sommeil.",
      question: "Sur quoi les spécialistes insistent-ils ?",
      options: [
        "Il est important de se coucher à des heures régulières",
        "Il faut dormir au moins dix heures",
        "La sieste remplace une nuit complète",
        "Le sommeil n'a pas d'effet sur la santé",
      ],
      answer: 0,
    },
    {
      level: "B2",
      text: "Chers collègues,\nAfin de favoriser l'équilibre entre vie professionnelle et vie personnelle, la direction a décidé qu'aucun courriel ne devra être envoyé entre 19 h et 7 h, sauf urgence. Les messages rédigés pendant cette période pourront être programmés pour un envoi le lendemain matin. Cette mesure entrera en vigueur le 1er avril.",
      question: "Quel est l'objectif de cette mesure ?",
      options: ["Réduire le nombre de réunions", "Protéger le temps personnel des employés", "Augmenter la productivité le soir", "Interdire le télétravail"],
      answer: 1,
    },
    {
      level: "B2",
      text: "Longtemps cantonnée aux festivals spécialisés, la bande dessinée québécoise s'exporte désormais en Europe, où plusieurs auteurs ont remporté des prix prestigieux. Les éditeurs attribuent ce succès à des récits très personnels, souvent autobiographiques, qui tranchent avec les grandes séries d'aventure traditionnelles.",
      question: "À quoi les éditeurs attribuent-ils ce succès ?",
      options: ["Au faible prix des albums", "Aux adaptations au cinéma", "Aux grandes séries d'aventure", "Au caractère personnel des récits"],
      answer: 3,
    },
    {
      level: "B2",
      text: "La semaine de quatre jours, testée par une centaine d'entreprises, a donné des résultats encourageants : baisse de l'absentéisme, meilleure fidélisation du personnel et productivité stable. Les chercheurs apportent cependant une nuance : le modèle fonctionne bien dans les bureaux, mais il reste difficile à appliquer dans les secteurs où une présence continue est nécessaire, comme la santé.",
      question: "Quelle limite les chercheurs soulignent-ils ?",
      options: [
        "La productivité baisse fortement",
        "Le modèle est difficile à appliquer dans certains secteurs",
        "Les employés s'absentent davantage",
        "Les entreprises perdent leurs employés",
      ],
      answer: 1,
    },
    {
      level: "B2",
      text: "Les applications de rencontre ont profondément transformé la manière de nouer des relations. Pour la sociologue Anne Roy, elles n'ont pourtant pas inventé grand-chose : « Elles reproduisent en réalité les logiques d'avant : on continue de choisir des partenaires qui nous ressemblent par le niveau d'études et le milieu social. »",
      question: "Que pense la sociologue ?",
      options: [
        "Les applications reproduisent les mêmes tendances sociales qu'avant",
        "Les applications ont créé de nouvelles façons de choisir un partenaire",
        "Les applications favorisent les rencontres entre milieux différents",
        "Les applications vont disparaître",
      ],
      answer: 0,
    },
    {
      level: "B2",
      text: "Le français québécois a conservé des mots et des prononciations qui ont disparu en France. Ainsi, « barrer la porte », pour « fermer à clé », était courant dans le français des siècles passés. Loin d'être des déformations, ces usages sont souvent plus anciens que ceux du français standard actuel.",
      question: "Que suggère le texte à propos du français québécois ?",
      options: [
        "C'est une version incorrecte du français de France",
        "Il a été influencé uniquement par l'anglais",
        "Il a gardé des formes anciennes du français",
        "Il n'a pas évolué depuis des siècles",
      ],
      answer: 2,
    },
    // C1
    {
      level: "C1",
      text: "Le recours croissant aux algorithmes dans le recrutement est souvent justifié par la promesse d'une plus grande objectivité. Encore faut-il rappeler que ces outils apprennent à partir de décisions passées : si celles-ci étaient biaisées, l'algorithme ne fera que reproduire, et parfois amplifier, les discriminations qu'il était censé éliminer.",
      question: "Quelle réserve l'auteur émet-il ?",
      options: [
        "Les algorithmes sont trop coûteux",
        "Les algorithmes risquent de reproduire les biais du passé",
        "Les recruteurs refusent d'utiliser ces outils",
        "Les algorithmes sont parfaitement neutres",
      ],
      answer: 1,
    },
    {
      level: "C1",
      text: "La protection des quartiers anciens présente un paradoxe bien connu des urbanistes : en préservant le bâti, on en accroît la valeur, ce qui attire une population plus aisée et chasse progressivement les habitants dont le mode de vie avait justement façonné le caractère du lieu. On préserve ainsi le décor en sacrifiant ceux qui l'animaient.",
      question: "Quel est le paradoxe décrit ?",
      options: [
        "Protéger un quartier peut en chasser les habitants d'origine",
        "Les quartiers anciens perdent de la valeur",
        "Les urbanistes refusent de protéger le patrimoine",
        "Les nouveaux habitants détruisent les bâtiments",
      ],
      answer: 0,
    },
    {
      level: "C1",
      text: "Que la croissance économique ne suffise pas à mesurer le bien-être d'une société, nul ne le conteste plus vraiment. La difficulté est ailleurs : les indicateurs alternatifs, qu'ils portent sur la santé, l'éducation ou l'environnement, peinent à s'imposer, faute d'un consensus sur la manière de pondérer des dimensions aussi hétérogènes.",
      question: "Selon l'auteur, pourquoi les indicateurs alternatifs peinent-ils à s'imposer ?",
      options: [
        "Parce qu'ils sont inutiles",
        "Parce que personne ne critique la croissance",
        "Parce qu'on ne s'accorde pas sur la façon de combiner leurs dimensions",
        "Parce qu'ils ignorent l'environnement",
      ],
      answer: 2,
    },
    {
      level: "C1",
      text: "Critique littéraire\nL'auteur ne cède jamais à la facilité du pathos. C'est par l'accumulation de détails anodins – un café qui refroidit, une lettre jamais ouverte – qu'il suggère le deuil de son personnage, laissant au lecteur le soin de mesurer l'ampleur de la perte.",
      question: "Comment le critique caractérise-t-il le style de l'auteur ?",
      options: ["Émotif et grandiloquent", "Humoristique et léger", "Technique et sans émotion", "Sobre et suggestif"],
      answer: 3,
    },
    {
      level: "C1",
      text: "On aurait tort de voir dans la montée du travail autonome une simple aspiration à la liberté. Pour nombre de travailleurs, il s'agit moins d'un choix que d'une contrainte : les entreprises confient à l'extérieur des fonctions autrefois salariées, transférant au passage les risques – maladie, chômage, retraite – vers des individus qui ne disposent pas des mêmes protections.",
      question: "Quelle est la thèse de l'auteur ?",
      options: [
        "Le travail autonome est toujours un choix libre",
        "Le travail autonome est souvent subi et rend les travailleurs plus vulnérables",
        "Les entreprises protègent mieux les travailleurs autonomes",
        "Les travailleurs autonomes gagnent plus que les salariés",
      ],
      answer: 1,
    },
    {
      level: "C1",
      text: "La sobriété numérique ne saurait se réduire à une affaire de gestes individuels, comme supprimer ses vieux courriels. L'essentiel de l'empreinte du numérique provient de la fabrication des appareils ; c'est donc d'abord leur durée de vie et leur renouvellement effréné qu'il convient de remettre en question.",
      question: "Sur quoi l'auteur veut-il attirer l'attention ?",
      options: [
        "Sur la fabrication et le remplacement trop rapide des appareils",
        "Sur la suppression des courriels inutiles",
        "Sur la consommation électrique des centres de données",
        "Sur l'usage des réseaux sociaux",
      ],
      answer: 0,
    },
    // C2
    {
      level: "C2",
      text: "S'il est un reproche que l'on ne saurait adresser à cet essai, c'est celui de la complaisance. L'auteur s'emploie, chapitre après chapitre, à démonter les certitudes de son propre camp, au risque de s'aliéner ceux-là mêmes qui constituaient son lectorat naturel.",
      question: "Que dit-on de l'auteur de l'essai ?",
      options: [
        "Il flatte les opinions de ses lecteurs habituels",
        "Il refuse de prendre position",
        "Il critique son propre camp, quitte à perdre une partie de ses lecteurs",
        "Il attaque uniquement ses adversaires",
      ],
      answer: 2,
    },
    {
      level: "C2",
      text: "Il n'est pas interdit de penser que la célébration unanime de la résilience participe d'un certain renoncement politique : à force d'exalter la capacité des individus à encaisser les chocs, on finit par tenir les chocs eux-mêmes pour acquis, et par dispenser ceux qui pourraient les prévenir de toute obligation.",
      question: "Quelle critique l'auteur formule-t-il ?",
      options: [
        "La résilience est une qualité surestimée chez les individus",
        "Les individus ne sont pas assez résilients",
        "Les gouvernements doivent encourager la résilience",
        "L'éloge de la résilience peut détourner de la prévention des crises",
      ],
      answer: 3,
    },
    {
      level: "C2",
      text: "Loin de constituer une parenthèse dans l'histoire des sciences, les controverses en sont le moteur même : c'est dans la confrontation des hypothèses, et non dans leur accumulation paisible, que se forgent les connaissances les plus solides. Prétendre clore un débat scientifique par l'autorité revient, dès lors, à méconnaître la nature même de la démarche.",
      question: "Selon l'auteur, quel rôle jouent les controverses scientifiques ?",
      options: [
        "Elles freinent le progrès des connaissances",
        "Elles sont essentielles à la construction du savoir",
        "Elles doivent être tranchées par les autorités",
        "Elles relèvent d'erreurs passagères",
      ],
      answer: 1,
    },
    {
      level: "C2",
      text: "Ce que l'on appelle aujourd'hui « liberté de choix » en matière de consommation tient parfois de l'illusion : la profusion d'options apparemment distinctes masque une concentration croissante de l'offre entre quelques groupes, si bien que le consommateur, en croyant arbitrer, ne fait souvent que choisir entre les déclinaisons d'un même produit.",
      question: "Quelle idée l'auteur développe-t-il ?",
      options: [
        "La diversité apparente de l'offre cache une concentration des producteurs",
        "Les consommateurs ont plus de vrais choix que jamais",
        "Les petites entreprises dominent le marché",
        "Le consommateur choisit toujours de façon rationnelle",
      ],
      answer: 0,
    },
  ],

  writing: [
    {
      title: "Tâche 1 – Message",
      prompt:
        "Vous venez d'emménager dans un nouveau quartier. Écrivez un message à vos voisins pour vous présenter et les inviter à prendre un verre chez vous samedi. Précisez l'heure, l'endroit et ce que vous proposez.",
      min: 60,
      max: 120,
      model:
        "Bonjour à tous,\n\nJe m'appelle Daniel et je viens d'emménager au 3e étage, appartement 12. Je suis arrivé du Sénégal il y a deux mois et je travaille comme infirmier à l'hôpital du quartier.\n\nPour faire votre connaissance, je vous invite à prendre un verre chez moi samedi prochain, à partir de 17 h. Je préparerai quelques spécialités sénégalaises et il y aura des boissons pour tout le monde, avec ou sans alcool. Les enfants sont les bienvenus !\n\nMerci de me dire si vous pouvez venir en laissant un mot sous ma porte.\n\nAu plaisir de vous rencontrer,\nDaniel",
      checklist: [
        "Tous les éléments demandés sont là : présentation, invitation, jour, heure, endroit, ce qui est proposé",
        "Formules d'ouverture et de fin adaptées à des voisins",
        "Phrases claires et bien reliées (et, pour, mais, parce que…)",
        "Vocabulaire et grammaire corrects : accords, conjugaisons, orthographe",
      ],
    },
    {
      title: "Tâche 2 – Article",
      prompt:
        "Sur le site Internet de votre ville, vous racontez une expérience récente : une journée de bénévolat ou une activité dans votre quartier. Expliquez ce que vous avez fait, ce que vous en avez pensé, et encouragez les lecteurs à participer.",
      min: 120,
      max: 150,
      model:
        "Une journée à la banque alimentaire\n\nSamedi dernier, j'ai passé la journée comme bénévole à la banque alimentaire de notre quartier. Le matin, nous avons trié les dons : conserves, pâtes, fruits et légumes offerts par les épiceries. L'après-midi, j'ai aidé à préparer les paniers et à les remettre aux familles.\n\nJe m'attendais à une journée fatigante, et c'était le cas, mais j'ai surtout été touché par l'ambiance. Les autres bénévoles venaient d'horizons très différents : des retraités, des étudiants, des nouveaux arrivants comme moi. J'ai pratiqué mon français toute la journée sans même m'en rendre compte !\n\nSi vous avez quelques heures de libres, n'hésitez pas : la banque alimentaire cherche toujours des bénévoles, surtout le samedi. Aucune expérience n'est nécessaire, seulement de la bonne humeur. Vous verrez, on reçoit autant qu'on donne.",
      checklist: [
        "Le récit est clair : ce qui s'est passé, dans l'ordre",
        "Vous donnez votre avis et vos impressions, avec des exemples",
        "Vous encouragez les lecteurs à participer",
        "Bonne maîtrise des temps du passé (passé composé et imparfait) et de l'orthographe",
      ],
    },
    {
      title: "Tâche 3 – Comparer deux points de vue",
      prompt:
        "Le journal de votre entreprise ouvre un débat sur le télétravail. Lisez les deux documents ci-dessous. Présentez les deux points de vue, puis donnez votre opinion de façon argumentée.",
      documents: [
        {
          title: "Document 1",
          text: "« Depuis que je travaille de la maison trois jours par semaine, je gagne près de deux heures par jour. Je suis plus concentrée, moins fatiguée, et j'ai enfin du temps pour ma famille. Pour moi, le télétravail est un vrai progrès. » – Nadia, comptable",
        },
        {
          title: "Document 2",
          text: "« Le télétravail isole. Les nouveaux employés apprennent beaucoup moins vite quand ils ne voient pas leurs collègues, et les échanges informels, ceux qui font naître les bonnes idées, ont presque disparu. » – Marc, directeur des ressources humaines",
        },
      ],
      min: 120,
      max: 180,
      model:
        "Le télétravail : liberté ou isolement ?\n\nLe télétravail divise. Pour Nadia, comptable, c'est un progrès : en travaillant de la maison, elle gagne du temps de transport, se concentre mieux et passe plus de temps en famille. Marc, directeur des ressources humaines, voit au contraire un risque d'isolement : selon lui, les nouveaux employés apprennent moins vite et les échanges spontanés entre collègues disparaissent.\n\nÀ mon avis, ces deux points de vue sont justes, et c'est pourquoi la meilleure solution est un équilibre. Le télétravail est précieux pour les tâches qui demandent de la concentration, et il améliore réellement la qualité de vie. En revanche, une entreprise ne peut pas fonctionner sans moments de rencontre. Je propose donc deux ou trois jours de télétravail par semaine, avec des journées communes au bureau pour les réunions d'équipe et l'accueil des nouveaux. Ainsi, chacun profite de la souplesse sans perdre le lien avec les autres.",
      checklist: [
        "Les deux points de vue sont présentés fidèlement, avec vos propres mots",
        "Votre opinion est claire et justifiée par des arguments",
        "Le texte est organisé : introduction, comparaison, opinion, conclusion, avec des connecteurs (en revanche, ainsi, c'est pourquoi…)",
        "Vocabulaire varié et grammaire correcte, phrases complexes bien construites",
      ],
    },
  ],

  speaking: [
    {
      title: "Tâche 1 – Entretien dirigé",
      prompt:
        "L'examinateur vous pose des questions sur vous. Présentez-vous : d'où vous venez, votre travail ou vos études, votre famille, vos loisirs, et pourquoi vous apprenez le français ou souhaitez vivre au Canada.",
      prepSeconds: 0,
      seconds: 120,
      ideas: [
        "Pouvez-vous vous présenter ?",
        "Quel est votre métier ? Qu'est-ce que vous aimez dans votre travail ?",
        "Que faites-vous pendant votre temps libre ?",
        "Pourquoi voulez-vous vous installer au Canada ?",
        "Depuis combien de temps apprenez-vous le français ?",
      ],
      model:
        "Je m'appelle Daniel, j'ai trente-deux ans et je viens de Dakar, au Sénégal. Je suis infirmier depuis huit ans, dans un service d'urgences. J'aime mon travail parce qu'il a un impact concret sur la vie des gens, même s'il est parfois épuisant. Je suis marié et nous avons une petite fille de quatre ans. Pendant mon temps libre, je joue au soccer et j'apprends le français tous les jours avec une application. Je souhaite m'installer au Canada parce que c'est un pays ouvert, où le système de santé a besoin d'infirmiers, et parce que j'aimerais vivre dans un milieu francophone.",
      checklist: [
        "J'ai parlé de façon continue, sans longues pauses",
        "J'ai répondu à chaque question avec des détails et des exemples",
        "Ma prononciation est claire et facile à comprendre",
        "J'ai utilisé des phrases variées et correctes (présent, passé, futur)",
      ],
    },
    {
      title: "Tâche 2 – Exercice en interaction",
      prompt:
        "Vous voulez vous inscrire dans un centre sportif près de chez vous. Vous téléphonez au centre. L'examinateur joue le rôle de l'employé. Posez-lui des questions pour obtenir toutes les informations utiles (activités, horaires, prix, conditions d'inscription…). Vous avez 2 minutes pour vous préparer, puis 3 minutes 30 pour poser vos questions.",
      prepSeconds: 120,
      seconds: 210,
      ideas: [
        "Bonjour, je voudrais des renseignements sur vos abonnements, s'il vous plaît.",
        "Quelles activités proposez-vous ? Y a-t-il des cours en groupe ?",
        "Quels sont vos horaires d'ouverture, en semaine et la fin de semaine ?",
        "Combien coûte l'abonnement mensuel ? Et à l'année ?",
        "Est-ce qu'il y a des réductions pour les étudiants ou les familles ?",
        "Faut-il un certificat médical pour s'inscrire ?",
        "Est-il possible de faire une séance d'essai gratuite ?",
        "Comment puis-je m'inscrire ? En ligne ou sur place ?",
      ],
      model:
        "Bonjour, je m'appelle Daniel. J'habite tout près et je voudrais m'inscrire à votre centre. Pourriez-vous me dire quelles activités vous proposez ? … Très bien. Est-ce qu'il y a des cours de natation pour adultes ? … Quels sont vos horaires d'ouverture la fin de semaine ? … Et combien coûte l'abonnement ? Est-ce que c'est moins cher si je paie pour l'année ? … Est-ce que je peux essayer avant de m'inscrire ? … Parfait. De quoi ai-je besoin pour l'inscription ? … Merci beaucoup pour ces renseignements, je passerai samedi matin. Bonne journée !",
      checklist: [
        "J'ai salué, je me suis présenté et j'ai expliqué pourquoi j'appelle",
        "J'ai posé au moins six questions variées sur des sujets différents",
        "Mes questions étaient bien formées (est-ce que, inversion, mots interrogatifs) et polies (je voudrais, pourriez-vous)",
        "J'ai réagi aux réponses et j'ai conclu poliment",
      ],
    },
    {
      title: "Tâche 3 – Expression d'un point de vue",
      prompt:
        "Répondez à la question suivante et justifiez votre opinion : « Selon vous, vaut-il mieux vivre en ville ou à la campagne ? »",
      prepSeconds: 0,
      seconds: 270,
      ideas: [
        "Annoncez clairement votre position dès le début",
        "Donnez au moins deux ou trois arguments, chacun avec un exemple",
        "Reconnaissez un argument du point de vue opposé (certes…, mais…)",
        "Terminez par une conclusion qui résume votre opinion",
        "Ville : emploi, transports, culture, services de santé / mais : bruit, coût du logement",
        "Campagne : calme, nature, espace / mais : isolement, voiture indispensable, moins d'emplois",
      ],
      model:
        "À mon avis, pour un nouvel arrivant, il vaut mieux vivre en ville, du moins au début. D'abord, c'est en ville que se trouvent la plupart des emplois, surtout dans des domaines comme la santé. Ensuite, les transports en commun permettent de se déplacer sans voiture, ce qui coûte beaucoup moins cher. Enfin, la ville offre des services essentiels : des cours de français, des organismes d'aide aux immigrants, des hôpitaux. Certes, la campagne a de vrais avantages : le calme, la nature, des logements plus grands et moins chers. Je comprends très bien les familles qui choisissent cette vie. Mais pour s'intégrer, trouver un travail et se créer un réseau, la ville me semble plus adaptée. Plus tard, une fois installé, je pourrais tout à fait envisager de m'installer à la campagne. En conclusion, je dirais que le meilleur choix dépend surtout de l'étape de la vie où l'on se trouve.",
      checklist: [
        "Mon opinion est claire dès le début",
        "J'ai donné plusieurs arguments, avec des exemples",
        "J'ai organisé mes idées (d'abord, ensuite, certes… mais, en conclusion)",
        "J'ai parlé avec aisance, avec un vocabulaire varié et une grammaire correcte",
      ],
    },
  ],
};

export const MOCKS = [MOCK_1];
