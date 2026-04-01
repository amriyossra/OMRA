import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ModalController } from '@ionic/angular';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface Article {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  date: string;
  readTime: string;
  views: number;
  likes: number;
  comments: number;
  featured: boolean;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  tags: string[];
}

interface Video {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  videoUrl: string;
  videoId: string;
  channelName: string;
  channelIcon: string;
  channelSubscribers?: string;
  views: number;
  likes: number;
  comments: number;
  date: string;
  category: string;
  tags: string[];
}

@Component({
  selector: 'app-blog',
  templateUrl: './blog.page.html',
  styleUrls: ['./blog.page.scss'],
  standalone:false
})
export class BlogPage implements OnInit {
  categories: string[] = ["Tous", "Guide Omra", "Lieux Saints", "Conseils pratiques", "Témoignages", "Vidéos", "Actualités"];
  activeCategory: string = "Tous";
  searchQuery: string = "";
  selectedArticle: Article | null = null;
  selectedVideo: Video | null = null;

  articles: Article[] = [
    {
      id: 1,
      title: "Guide complet de la Omra : Étapes et rituels essentiels",
      excerpt: "Découvrez les étapes incontournables de la Omra, de l'Ihram au Tawaf, en passant par le Sa'i entre Safa et Marwa. Un guide détaillé pour les pèlerins.",
      content: `
        <div class="article-intro">
          <p>La Omra, souvent appelée le "petit pèlerinage", est un acte d'adoration profondément spirituel qui peut être accompli à tout moment de l'année. Contrairement au Hajj, elle n'est pas obligatoire mais hautement recommandée dans l'Islam. Ce guide vous accompagnera pas à pas dans la réalisation de ce voyage sacré.</p>
        </div>

        <h2>Les préparatifs avant le départ</h2>
        <p>Avant d'entreprendre votre voyage pour la Omra, une préparation minutieuse est essentielle tant sur le plan spirituel que matériel.</p>
        
        <h3>Préparation spirituelle</h3>
        <ul>
          <li><strong>Apprendre les rites :</strong> Familiarisez-vous avec les différentes étapes de la Omra et les invocations à réciter.</li>
          <li><strong>Se repentir sincèrement :</strong> Purifiez votre cœur et votre intention pour ce voyage sacré.</li>
          <li><strong>Lire le Coran :</strong> Augmentez votre lecture du Coran avant le départ.</li>
        </ul>

        <h3>Préparation matérielle</h3>
        <ul>
          <li><strong>Documents :</strong> Passeport valide (au moins 6 mois), visa, billets d'avion, assurances.</li>
          <li><strong>Santé :</strong> Vaccins recommandés, trousse de premiers secours, médicaments personnels.</li>
          <li><strong>Bagages :</strong> Vêtements appropriés (ihram pour les hommes, tenues modestes pour les femmes), chaussures confortables.</li>
        </ul>

        <h2>L'arrivée à La Mecque</h2>
        <p>Dès que vous entrez dans le périmètre sacré (Miqat), vous devez entrer en état d'Ihram, qui marque le début des rites de la Omra.</p>

        <div class="important-note">
          <h4>⚠️ Point important</h4>
          <p>L'Ihram implique des règles spécifiques : interdiction de se couper les cheveux, d'utiliser du parfum, d'avoir des relations conjugales, etc.</p>
        </div>

        <h2>Les 5 étapes principales de la Omra</h2>

        <h3>1. L'Ihram (الإحرام)</h3>
        <p>L'Ihram est l'état de sacralisation que le pèlerin doit adopter avant d'entrer dans les limites du Haram.</p>
        <ul>
          <li><strong>Pour les hommes :</strong> Porter deux pièces de tissu blanc non cousu (izar et rida).</li>
          <li><strong>Pour les femmes :</strong> Porter leurs vêtements habituels modestes, de préférence blancs.</li>
        </ul>
        <p>L'intention (Niyyah) est formulée : "Ô Seigneur, je me présente pour la Omra". Ensuite, la Talbiyah est récitée :</p>
        <blockquote>
          "Labbayka Allahumma labbayk, labbayka la sharika laka labbayk, inna al-hamda wa an-ni'mata laka wa al-mulk, la sharika lak."
        </blockquote>

        <h3>2. Le Tawaf (الطواف)</h3>
        <p>Le Tawaf consiste à effectuer sept tours autour de la Kaaba dans le sens inverse des aiguilles d'une montre.</p>
        <ul>
          <li>Chaque tour commence et se termine à la Pierre Noire (Al-Hajar al-Aswad).</li>
          <li>Durant les trois premiers tours, les hommes accélèrent le pas (Raml).</li>
          <li>Découvrir l'épaule droite (Idtiba') pendant tout le Tawaf pour les hommes.</li>
        </ul>

        <div class="highlight-box">
          <h4>Invocations recommandées</h4>
          <p>Entre le Yémeni Corner et la Pierre Noire, récitez : "Rabbana atina fi d-dunya hasanatan wa fi l-akhirati hasanatan wa qina 'adhaba n-nar".</p>
        </div>

        <h3>3. La prière à Maqam Ibrahim</h3>
        <p>Après le Tawaf, le pèlerin effectue deux rak'ats de prière derrière le Maqam Ibrahim (station d'Abraham), si possible, ou ailleurs dans la Mosquée Sacrée.</p>

        <h3>4. Le Sa'i (السعي)</h3>
        <p>Le Sa'i consiste à parcourir sept fois la distance entre les collines de Safa et Marwa, en commémoration de Hajar, la femme du prophète Ibrahim.</p>
        <ul>
          <li>Le parcours fait environ 450 mètres (total d'environ 3.15 km pour les 7 allers-retours).</li>
          <li>Les hommes accélèrent le pas entre les deux marqueurs verts.</li>
          <li>À chaque montée sur Safa et Marwa, on se tourne vers la Kaaba et on fait des invocations.</li>
        </ul>

        <div class="spiritual-meaning">
          <h4>✧ Signification spirituelle</h4>
          <p>Le Sa'i symbolise la recherche désespérée d'eau par Hajar pour son fils Ismaïl, et sa confiance absolue en Dieu. C'est un acte de persévérance et de foi.</p>
        </div>

        <h3>5. Le rasage ou la coupe des cheveux</h3>
        <p>Pour finaliser la Omra, les hommes se rasent la tête (Taqsir) ou se coupent les cheveux (Halq), tandis que les femmes coupent une petite mèche (environ 2-3 cm).</p>

        <h2>Après la Omra</h2>
        <p>Une fois la Omra terminée, vous sortez de l'état d'Ihram et pouvez reprendre vos activités normales. Profitez de votre séjour à La Mecque pour :</p>
        <ul>
          <li>Prier davantage dans la Mosquée Sacrée (une prière y vaut 100,000 prières ailleurs).</li>
          <li>Visiter les lieux historiques comme la grotte de Hira, le mont Arafat, Mina, etc.</li>
          <li>Accomplir des Omras supplémentaires si vous le souhaitez.</li>
        </ul>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>La Omra est une expérience spirituelle unique qui purifie l'âme et rapproche le croyant de son Créateur. Que ce guide vous aide à accomplir vos rites sereinement et à vivre pleinement ce moment sacré. Qu'Allah accepte votre Omra et vous accorde Ses bénédictions.</p>
        </div>
      `,
      image: "assets/blog-kaaba.jpg",
      category: "Guide Omra",
      date: "15 Février 2026",
      readTime: "8 min",
      views: 12400,
      likes: 856,
      comments: 124,
      featured: true,
      author: {
        name: "Dr. Ahmed Mansour",
        avatar: "assets/author-1.jpg",
        role: "Spécialiste en études islamiques"
      },
      tags: ["Omra", "Guide", "Rituels", "Pèlerinage"]
    },
    {
      id: 2,
      title: "Al-Masjid an-Nabawi : La Mosquée du Prophète à Médine - Histoire et architecture",
      excerpt: "Explorez l'histoire fascinante et l'architecture magnifique de la mosquée du Prophète Muhammad ﷺ à Médine, l'un des lieux les plus sacrés de l'Islam.",
      content: `
        <div class="article-intro">
          <p>Al-Masjid an-Nabawi, la Mosquée du Prophète à Médine, est le deuxième lieu le plus sacré de l'Islam après la Mosquée Sacrée de La Mecque. Fondée par le Prophète Muhammad ﷺ lui-même, elle est un lieu de spiritualité, d'histoire et d'architecture exceptionnelle.</p>
        </div>

        <h2>Histoire de la mosquée</h2>
        
        <h3>La fondation (622 après J.-C.)</h3>
        <p>À son arrivée à Médine après la Hijra (émigration), le Prophète Muhammad ﷺ fit construire une mosquée simple à l'endroit où sa chamelle s'agenouilla. Le terrain appartenait à deux orphelins, Sahl et Suhayl. Le Prophète acheta le terrain et participa personnellement à la construction.</p>
        
        <p>La mosquée originale était très modeste :</p>
        <ul>
          <li>Murs en briques de terre crue</li>
          <li>Toit en feuilles de palmier soutenu par des troncs de palmiers</li>
          <li>Sol en terre battue</li>
          <li>Dimensions approximatives : 35 m x 30 m</li>
        </ul>

        <div class="historical-fact">
          <h4>📜 Fait historique</h4>
          <p>La Qibla (direction de la prière) était initialement vers Jérusalem. Ce n'est qu'en 624 après J.-C. que la direction fut changée vers La Mecque suite à une révélation divine (Coran 2:144).</p>
        </div>

        <h3>Les premières expansions sous les Califes bien guidés</h3>
        
        <h4>Sous le Calife Omar ibn al-Khattab (638 après J.-C.)</h4>
        <p>Le calife Omar entreprit la première expansion de la mosquée, ajoutant des terres adjacentes et faisant construire un mur de pierres autour de la cour. La superficie passa à environ 50 m x 50 m.</p>
        
        <h4>Sous le Calife Othman ibn Affan (649-650 après J.-C.)</h4>
        <p>Othman fit reconstruire la mosquée en pierres taillées et en plâtre. Il ajouta des colonnes de pierre et un toit en bois de teck. La superficie atteignit environ 60 m x 60 m.</p>

        <h2>Architecture et évolution à travers les siècles</h2>

        <h3>La période omeyyade</h3>
        <p>Le calife omeyyade Al-Walid I (705-715 après J.-C.) entreprit une rénovation majeure :</p>
        <ul>
          <li>Reconstruction en pierres taillées</li>
          <li>Ajout de quatre minarets</li>
          <li>Construction du premier mihrab (niche indiquant la direction de la prière)</li>
          <li>Installation de mosaïques et de décorations</li>
        </ul>

        <h3>La période abbasside</h3>
        <p>Les califes abbassides apportèrent des améliorations significatives :</p>
        <ul>
          <li>Le calife Al-Mahdi (775-785) agrandit la mosquée vers le nord</li>
          <li>Le calife Al-Ma'mun (813-833) restaura et embellit la mosquée</li>
          <li>Le calife Al-Mutawakkil (847-861) ajouta des décorations en marbre</li>
        </ul>

        <h3>La période mamelouke</h3>
        <p>Les sultans mamelouks accordèrent une attention particulière à la mosquée :</p>
        <ul>
          <li>Le sultan Qalawun (1280) fit construire une coupole au-dessus de la tombe du Prophète</li>
          <li>Le sultan Al-Nasir Muhammad (1309) restaura et embellit la mosquée</li>
          <li>Le sultan Qaytbay (1482) ajouta des décorations raffinées</li>
        </ul>

        <h3>La période ottomane</h3>
        <p>Les sultans ottomans marquèrent profondément l'architecture de la mosquée :</p>
        <ul>
          <li>Le sultan Soliman le Magnifique (1539) reconstruisit les murs et les minarets</li>
          <li>Le sultan Abdulmecid I (1849) entreprit une rénovation majeure</li>
          <li>Construction du célèbre dôme vert (Kubba al-Khadra)</li>
          <li>Ajout de calligraphies ottomanes et de décorations en faïence d'Iznik</li>
        </ul>

        <div class="architecture-highlight">
          <h4>🏛️ Le Dôme Vert</h4>
          <p>Le dôme vert, construit en 1837 sous le sultan Mahmud II, marque l'emplacement de la tombe du Prophète Muhammad ﷺ, ainsi que celles de ses compagnons Abu Bakr et Omar. Il fut peint en vert en 1839 et est devenu un symbole emblématique de Médine.</p>
        </div>

        <h2>La Rawdah ash-Sharifah - Le Jardin du Paradis</h2>
        <p>La Rawdah, ou "Jardin du Paradis", est l'espace entre la tombe du Prophète et son minbar. Le Prophète a dit : "Entre ma maison et mon minbar se trouve un jardin parmi les jardins du Paradis."</p>
        
        <p>Caractéristiques de la Rawdah :</p>
        <ul>
          <li>Elle est recouverte d'un tapis vert distinctif pour la différencier du reste de la mosquée</li>
          <li>Prier dans la Rawdah est une bénédiction spéciale</li>
          <li>C'est l'un des endroits les plus recherchés par les visiteurs</li>
        </ul>

        <h2>La mosquée moderne - L'expansion saoudienne</h2>

        <h3>Première expansion saoudienne (1955-1973)</h3>
        <p>Le roi Abdulaziz puis le roi Saud entreprirent une expansion massive :</p>
        <ul>
          <li>La superficie passa à 16 327 m²</li>
          <li>Ajout de nouvelles portes et de minarets</li>
          <li>Construction de bibliothèques et de salles de prière pour femmes</li>
          <li>Installation de systèmes de climatisation modernes</li>
        </ul>

        <h3>Deuxième expansion saoudienne (1985-1994)</h3>
        <p>Sous le roi Fahd, une nouvelle expansion spectaculaire eut lieu :</p>
        <ul>
          <li>La superficie atteignit 98 500 m²</li>
          <li>Ajout de 27 nouvelles cours (saha)</li>
          <li>Construction de 10 nouveaux minarets (total de 12)</li>
          <li>Installation de 250 parasols géants dans les cours extérieures</li>
          <li>Capacité d'accueil : plus de 650 000 fidèles</li>
        </ul>

        <h3>Troisième expansion saoudienne (2012-présent)</h3>
        <p>Sous le roi Salmane, l'expansion actuelle est la plus grande de l'histoire :</p>
        <ul>
          <li>Augmentation de la capacité à plus de 1,6 million de fidèles</li>
          <li>Ajout de 6 nouveaux minarets</li>
          <li>Construction de nouvelles cours et d'infrastructures modernes</li>
          <li>Développement des zones autour de la mosquée</li>
          <li>Amélioration des systèmes de transport et d'accès</li>
        </ul>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>Al-Masjid an-Nabawi n'est pas seulement un lieu de prière, mais un témoignage vivant de l'histoire de l'Islam et de la dévotion des musulmans à travers les siècles. Chaque pierre, chaque colonne raconte une histoire de foi, de sacrifice et d'amour pour le Prophète Muhammad ﷺ. Visiter cette mosquée sacrée est une expérience spirituelle inoubliable qui marque le cœur du croyant pour toujours.</p>
        </div>
      `,
      image: "assets/blog-medina.jpg",
      category: "Lieux Saints",
      date: "10 Février 2026",
      readTime: "12 min",
      views: 9800,
      likes: 723,
      comments: 98,
      featured: true,
      author: {
        name: "Prof. Fatima Zahra",
        avatar: "assets/author-2.jpg",
        role: "Historienne de l'art islamique"
      },
      tags: ["Médine", "Mosquée du Prophète", "Histoire", "Architecture"]
    },
    {
      id: 3,
      title: "Le Sa'i entre Safa et Marwa : Signification spirituelle et historique",
      excerpt: "Comprenez la profonde signification spirituelle du Sa'i, ce parcours entre les deux collines qui commémore le sacrifice et la persévérance de Hajar.",
      content: `
        <div class="article-intro">
          <p>Le Sa'i est l'un des rituels les plus émouvants de la Omra et du Hajj. Ce parcours entre les deux collines de Safa et Marwa symbolise la recherche désespérée d'eau par Hajar pour son fils Ismaïl, et sa confiance absolue en Dieu. Plongeons dans la signification profonde de ce rite ancestral.</p>
        </div>

        <h2>L'histoire de Hajar - Un acte de foi et de persévérance</h2>
        
        <p>Pour comprendre le Sa'i, il faut remonter à l'histoire d'Abraham (Ibrahim), de son épouse Hajar et de leur fils Ismaïl.</p>

        <h3>Le contexte historique</h3>
        <p>Sur ordre divin, le prophète Ibrahim laissa son épouse Hajar et leur fils Ismaïl, encore nourrisson, dans la vallée aride et désertique de La Mecque. Avec seulement une outre d'eau et quelques dattes, il s'en alla, confiant en la protection divine.</p>

        <blockquote>
          <p>Hajar demanda : "Est-ce Dieu qui t'a ordonné cela ?"</p>
          <p>Ibrahim répondit : "Oui."</p>
          <p>Alors Hajar dit avec une foi inébranlable : "Alors Il ne nous abandonnera pas."</p>
        </blockquote>

        <div class="spiritual-lesson">
          <h4>🌟 Leçon spirituelle</h4>
          <p>La réponse de Hajar est un exemple parfait de confiance absolue en Dieu (Tawakkul). Malgré une situation apparemment désespérée, elle savait que Dieu ne l'abandonnerait pas.</p>
        </div>

        <h3>La recherche désespérée d'eau</h3>
        <p>Quand les provisions s'épuisèrent et que la soif commença à tourmenter son fils, Hajar se mit à chercher de l'eau désespérément. Elle monta sur la colline de Safa, la plus proche, pour scruter l'horizon à la recherche de secours. N'ayant rien vu, elle descendit et courut vers l'autre colline, Marwa. Elle fit ce trajet sept fois, courant entre les deux collines, le cœur rempli d'angoisse mais aussi d'espoir.</p>

        <h2>Le miracle de Zamzam</h2>
        <p>Alors qu'elle effectuait son septième trajet, épuisée et désespérée, un miracle se produisit. L'ange Jibrîl (Gabriel) frappa le sol du talon (ou de son aile), et l'eau jaillit miraculeusement. C'est la source de Zamzam qui coule encore aujourd'hui, intarissable depuis des millénaires.</p>

        <div class="miracle-box">
          <h4>💧 Le miracle de Zamzam</h4>
          <p>Zamzam est l'un des miracles permanents de l'Islam. L'eau n'a jamais tari, même après avoir été bue par des millions de pèlerins chaque année. Des études scientifiques ont montré qu'elle contient des minéraux bénéfiques en quantités optimales.</p>
        </div>

        <h2>Le Sa'i dans la pratique</h2>

        <h3>Le parcours</h3>
        <p>Les pèlerins parcourent la distance de 450 mètres entre Safa et Marwa sept fois, marchant dans un couloir climatisé au sein du Masjid al-Haram.</p>

        <ul>
          <li><strong>Départ :</strong> On commence à Safa, en montant sur la colline si possible, face à la Kaaba.</li>
          <li><strong>Invocations :</strong> On récite des invocations, notamment : "Allahu Akbar, la ilaha illa Allah, wa lillahi al-hamd".</li>
          <li><strong>Les marqueurs verts :</strong> Entre les deux marqueurs verts, les hommes accélèrent le pas (un peu comme une course légère) pour commémorer la hâte de Hajar.</li>
          <li><strong>Arrivée à Marwa :</strong> On répète les mêmes invocations et on se tourne vers la Kaaba.</li>
          <li><strong>Répétition :</strong> On refait le trajet en sens inverse, et ainsi de suite sept fois (l'aller compte pour un, le retour pour deux, etc.)</li>
        </ul>

        <h3>Le symbolisme des marqueurs verts</h3>
        <p>Les marqueurs verts dans le couloir du Sa'i indiquent l'endroit où Hajar aurait couru le plus vite, car de là, elle perdait de vue son fils et craignait pour sa vie. Courir entre ces marqueurs est une façon de revivre son angoisse et sa détermination.</p>

        <h2>La signification spirituelle profonde</h2>

        <h3>Un acte de foi</h3>
        <p>Le Sa'i n'est pas un simple exercice physique. C'est un acte de foi qui nous connecte à l'histoire sacrée de Hajar. En refaisant son parcours, nous revivons son expérience et nous nous imprégnons de sa confiance en Dieu.</p>

        <h3>Le symbole de la persévérance</h3>
        <p>Hajar n'a pas abandonné. Elle a cherché, persévéré, malgré la chaleur, la soif et l'angoisse. Le Sa'i nous enseigne que dans les moments difficiles, il ne faut pas baisser les bras, mais persévérer et avoir confiance en Dieu.</p>

        <h3>La maternité sacrée</h3>
        <p>Le Sa'i honore la maternité de Hajar, son amour inconditionnel pour son fils. C'est l'un des rares rituels majeurs de l'Islam qui commémore une femme, soulignant l'importance et la dignité de la femme dans la tradition islamique.</p>

        <h3>La confiance en Dieu (Tawakkul)</h3>
        <p>Malgré sa recherche active, Hajar n'a pas perdu confiance en Dieu. C'est cette confiance qui a attiré la miséricorde divine sous forme du miracle de Zamzam. Le Sa'i nous enseigne l'équilibre entre l'action humaine et la confiance en Dieu.</p>

        <div class="reflection-box">
          <h4>🤔 Réflexion personnelle</h4>
          <p>En faisant le Sa'i, demandez-vous : dans quels domaines de ma vie ai-je besoin de persévérer comme Hajar ? Ai-je vraiment confiance que Dieu ne m'abandonnera pas, même dans les moments difficiles ?</p>
        </div>

        <h2>Les invocations pendant le Sa'i</h2>
        <p>Il n'y a pas d'invocations obligatoires pendant le Sa'i. On peut réciter ce que l'on veut : le Coran, des prières personnelles, des louanges à Dieu, etc. Cependant, il est recommandé de réciter :</p>

        <ul>
          <li>"Rabbana atina fi d-dunya hasanatan wa fi l-akhirati hasanatan wa qina 'adhaba n-nar" (Notre Seigneur, accorde-nous une belle part dans ce monde et une belle part dans l'au-delà, et protège-nous du châtiment de l'Enfer).</li>
          <li>"Allahumma inni as'aluka al-'afwa wa al-'afiyah fi d-dunya wa l-akhirah" (Ô Dieu, je Te demande le pardon et le bien-être dans ce monde et dans l'au-delà).</li>
        </ul>

        <h2>Le Sa'i aujourd'hui</h2>

        <h3>Le complexe moderne du Sa'i</h3>
        <p>Aujourd'hui, le parcours du Sa'i se fait dans un immense complexe climatisé à plusieurs niveaux, capable d'accueillir des centaines de milliers de pèlerins simultanément. Des écrans géants affichent des versets et des invocations. Malgré la modernisation, l'essence spirituelle du rite reste intacte.</p>

        <h3>Conseils pratiques</h3>
        <ul>
          <li><strong>Hydratation :</strong> Buvez de l'eau de Zamzam régulièrement, surtout si vous faites le Sa'i pendant les heures chaudes.</li>
          <li><strong>Rythme :</strong> Ne vous épuisez pas. Le Sa'i demande un effort physique, surtout pour les personnes âgées ou à mobilité réduite.</li>
          <li><strong>Fauteuils roulants :</strong> Des fauteuils roulants sont disponibles pour ceux qui en ont besoin.</li>
          <li><strong>Présence spirituelle :</strong> Essayez de rester concentré et présent spirituellement, malgré la foule.</li>
        </ul>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>Le Sa'i est bien plus qu'un simple rituel. C'est une plongée dans l'histoire sacrée, une leçon de foi, de persévérance et de confiance en Dieu. Chaque pas entre Safa et Marwa nous rappelle que même dans les moments les plus sombres, Dieu est là, et que Sa miséricorde peut jaillir là où on l'attend le moins. Que votre Sa'i soit une expérience spirituelle profonde qui transforme votre cœur et votre vie.</p>
        </div>
      `,
      image: "assets/blog-sai.jpg",
      category: "Guide Omra",
      date: "5 Février 2026",
      readTime: "7 min",
      views: 7200,
      likes: 512,
      comments: 67,
      featured: false,
      author: {
        name: "Imam Hassan Ali",
        avatar: "assets/author-3.jpg",
        role: "Imam et conférencier"
      },
      tags: ["Sa'i", "Hajar", "Zamzam", "Spiritualité"]
    },
    {
      id: 4,
      title: "Conseils pratiques pour votre première Omra : Guide du voyageur",
      excerpt: "Préparez votre premier voyage sacré avec nos conseils d'experts : documents, bagages, santé, comportement et astuces pour un séjour serein.",
      content: `
        <div class="article-intro">
          <p>Votre première Omra est un moment unique et émouvant. Pour que tout se passe au mieux, une bonne préparation est essentielle. Voici un guide pratique complet avec tous les conseils dont vous aurez besoin.</p>
        </div>

        <h2>1. Préparation administrative</h2>

        <h3>Passeport et visa</h3>
        <ul>
          <li>Votre passeport doit être valide au moins 6 mois après la date d'entrée en Arabie Saoudite.</li>
          <li>Le visa Omra peut être obtenu en ligne via la plateforme "Nusuk" ou via une agence de voyage agréée.</li>
          <li>Prévoyez des copies de votre passeport et de votre visa, à garder séparément.</li>
        </ul>

        <h3>Assurance</h3>
        <p>Souscrivez une assurance voyage complète qui couvre :</p>
        <ul>
          <li>Les frais médicaux et d'hospitalisation</li>
          <li>Le rapatriement</li>
          <li>L'annulation de voyage</li>
          <li>La perte de bagages</li>
        </ul>

        <h3>Documents importants</h3>
        <p>Préparez un dossier avec :</p>
        <ul>
          <li>Passeport et visa</li>
          <li>Billets d'avion</li>
          <li>Confirmation d'hébergement</li>
          <li>Assurance voyage</li>
          <li>Ordonnances pour les médicaments</li>
          <li>Photos d'identité (au cas où)</li>
        </ul>

        <h2>2. Préparation médicale</h2>

        <h3>Vaccins recommandés</h3>
        <p>Les autorités saoudiennes recommandent ou exigent certains vaccins :</p>
        <ul>
          <li><strong>Méningite :</strong> Vaccin exigé, certificat obligatoire</li>
          <li><strong>Grippe saisonnière :</strong> Recommandé</li>
          <li><strong>Hépatite A et B :</strong> Recommandé</li>
          <li><strong>COVID-19 :</strong> Vaccination recommandée</li>
          <li><strong>Tétanos, Diphtérie, Polio :</strong> À jour</li>
        </ul>

        <h3>Trousse de premiers secours</h3>
        <p>Préparez une petite trousse avec :</p>
        <ul>
          <li>Antidouleurs (paracétamol, ibuprofène)</li>
          <li>Antiseptique et pansements</li>
          <li>Médicaments contre le mal de transport</li>
          <li>Antihistaminiques (allergies)</li>
          <li>Médicaments contre les troubles digestifs</li>
          <li>Crème solaire</li>
          <li>Désinfectant pour les mains</li>
          <li>Masques</li>
        </ul>

        <div class="health-tip">
          <h4>💊 Conseil santé</h4>
          <p>Si vous prenez des médicaments sur ordonnance, emportez suffisamment pour toute la durée du séjour, plus quelques jours supplémentaires en cas de retard. Gardez-les dans leur emballage d'origine avec l'ordonnance.</p>
        </div>

        <h2>3. Bagages : quoi emporter ?</h2>

        <h3>Tenues pour la Omra</h3>
        <ul>
          <li><strong>Pour les hommes :</strong> Deux pièces de tissu blanc pour l'Ihram (de préférence en coton), serviette, sandales confortables.</li>
          <li><strong>Pour les femmes :</strong> Tenues amples et modestes (abaya, robes longues, pantalons amples), foulards (de préférence blancs pour l'Ihram).</li>
        </ul>

        <h3>Vêtements pour après la Omra</h3>
        <ul>
          <li>Vêtements légers et confortables pour la journée</li>
          <li>Veste légère pour les soirées (climatisation parfois forte)</li>
          <li>Chaussures confortables (vous marcherez beaucoup)</li>
          <li>Tongs pour les douches communes</li>
          <li>Pyjamas</li>
        </ul>

        <h3>Articles de toilette</h3>
        <ul>
          <li>Savon sans parfum (pour l'état d'Ihram)</li>
          <li>Shampoing, dentifrice, brosse à dents</li>
          <li>Déodorant sans parfum</li>
          <li>Crème hydratante</li>
          <li>Lingettes rafraîchissantes</li>
          <li>Mouchoirs en papier</li>
        </ul>

        <h3>Autres indispensables</h3>
        <ul>
          <li>Tapis de prière léger</li>
          <li>Coran de poche</li>
          <li>Livre d'invocations</li>
          <li>Lampe de poche ou lampe frontale</li>
          <li>Bouteille d'eau réutilisable</li>
          <li>Chargeur portable pour téléphone</li>
          <li>Adaptateur universel (prises de type G en Arabie Saoudite)</li>
          <li>Petit sac à dos pour les sorties</li>
          <li>Épingles de sûreté (pour les femmes)</li>
        </ul>

        <h2>4. Préparation spirituelle</h2>

        <h3>Apprendre les rites</h3>
        <p>Avant le départ, familiarisez-vous avec :</p>
        <ul>
          <li>Les étapes de la Omra</li>
          <li>Les invocations à réciter</li>
          <li>Les règles de l'Ihram</li>
          <li>Ce qui est permis ou interdit pendant la Omra</li>
        </ul>

        <h3>Se repentir</h3>
        <p>Le pèlerinage est une occasion de purification. Avant de partir :</p>
        <ul>
          <li>Repentez-vous sincèrement de vos péchés</li>
          <li>Demandez pardon à ceux que vous avez pu offenser</li>
          <li>Remboursez vos dettes si possible</li>
          <li>Réconciliez-vous avec vos proches</li>
        </ul>

        <h3>Lire le Coran</h3>
        <p>Augmentez votre lecture du Coran dans les semaines précédant le départ. Cela vous préparera spirituellement et vous permettra d'être plus connecté pendant votre séjour.</p>

        <h2>5. Sur place : conseils pratiques</h2>

        <h3>À La Mecque</h3>
        <ul>
          <li>Arrivez tôt à la Mosquée Sacrée pour éviter la foule, surtout pour les prières obligatoires.</li>
          <li>Buvez régulièrement de l'eau de Zamzam pour rester hydraté.</li>
          <li>Portez des chaussures faciles à enlever (vous les enlèverez souvent).</li>
          <li>Gardez vos objets de valeur dans le coffre de l'hôtel.</li>
          <li>Utilisez l'application "Tawakkalna" pour les réservations (Rawdah, etc.).</li>
        </ul>

        <h3>À Médine</h3>
        <ul>
          <li>Réservez votre visite à la Rawdah via l'application dès que possible.</li>
          <li>Visitez les lieux historiques autour de Médine (mont Uhud, mosquée Quba, etc.).</li>
          <li>Profitez de l'atmosphère paisible de Médine pour vous recueillir.</li>
        </ul>

        <h3>Gestion de la fatigue</h3>
        <p>Le pèlerinage est physiquement exigeant. Pour éviter l'épuisement :</p>
        <ul>
          <li>Dormez suffisamment, même si c'est par tranches.</li>
          <li>Hydratez-vous constamment.</li>
          <li>Mangez équilibré (fruits, légumes, protéines).</li>
          <li>Faites des pauses régulières.</li>
          <li>Ne forcez pas si vous êtes fatigué ou malade.</li>
        </ul>

        <h2>6. Pièges à éviter</h2>
        <ul>
          <li><strong>Bousculades :</strong> Évitez les heures de pointe, ne forcez pas pour toucher la Pierre Noire.</li>
          <li><strong>Arnaques :</strong> Méfiez-vous des faux guides, des vendeurs trop insistants.</li>
          <li><strong>Déshydratation :</strong> Buvez même si vous n'avez pas soif.</li>
          <li><strong>Perte de groupe :</strong> Ayez un point de rendez-vous en cas de séparation.</li>
          <li><strong>Oublis :</strong> Notez les invocations importantes sur un petit carnet.</li>
        </ul>

        <h2>7. Applications utiles</h2>
        <ul>
          <li><strong>Nusuk :</strong> Pour les visas et les réservations</li>
          <li><strong>Tawakkalna :</strong> Pour les réservations (Rawdah)</li>
          <li><strong>Google Maps :</strong> Pour se repérer</li>
          <li><strong>Prière et invocations :</strong> Plusieurs applications disponibles</li>
          <li><strong>Translate :</strong> Pour communiquer si besoin</li>
        </ul>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>Une bonne préparation est la clé d'une Omra réussie et sereine. Prenez le temps de vous préparer matériellement et spirituellement. Et surtout, restez concentré sur l'essentiel : votre relation avec Dieu et la purification de votre cœur. Qu'Allah accepte votre Omra et vous accorde un voyage béni.</p>
        </div>
      `,
      image: "assets/blog-kaaba.jpg",
      category: "Conseils pratiques",
      date: "1 Février 2026",
      readTime: "10 min",
      views: 15600,
      likes: 1245,
      comments: 234,
      featured: false,
      author: {
        name: "Karim Benali",
        avatar: "assets/author-4.jpg",
        role: "Guide de voyage spécialisé"
      },
      tags: ["Conseils", "Préparation", "Voyage", "Pratique"]
    },
    {
      id: 5,
      title: "Omra pendant le Ramadan : Une expérience spirituelle unique",
      excerpt: "Effectuer la Omra pendant le mois sacré du Ramadan équivaut à un Hajj en récompense. Découvrez cette expérience spirituelle exceptionnelle et nos conseils pour en profiter pleinement.",
      content: `
        <div class="article-intro">
          <p>Le Prophète Muhammad ﷺ a dit : "Une Omra pendant le Ramadan équivaut à un Hajj avec moi" (rapporté par Bukhari et Muslim). Cette parole prophétique suffit à comprendre l'immense mérite d'accomplir la Omra pendant ce mois béni. Découvrez les spécificités de cette expérience unique.</p>
        </div>

        <h2>Le mérite exceptionnel de la Omra en Ramadan</h2>
        
        <p>Le hadith est clair : la récompense de la Omra accomplie pendant le Ramadan est comparable à celle d'un Hajj accompli avec le Prophète ﷺ. Cela ne signifie pas que la Omra remplace le Hajj, mais souligne l'immense récompense de cet acte d'adoration pendant ce mois sacré.</p>

        <div class="hadith-box">
          <h4>📖 Hadith</h4>
          <p>Le Prophète ﷺ a dit : "La Umra au mois de Ramadan équivaut à un Hajj (ou à un Hajj avec moi)." (Rapporté par Al-Bukhari et Muslim)</p>
        </div>

        <h2>Pourquoi la Omra en Ramadan est-elle si spéciale ?</h2>

        <h3>La multiplication des récompenses</h3>
        <p>Pendant le Ramadan, toutes les bonnes actions sont multipliées. Une prière obligatoire vaut 70 prières, et les prières surérogatoires valent l'équivalent des prières obligatoires en dehors du Ramadan. Accomplir la Omra dans ce contexte multiplie donc sa récompense de manière exponentielle.</p>

        <h3>La Nuit du Destin (Laylat al-Qadr)</h3>
        <p>La Nuit du Destin, qui a lieu pendant les dix derniers jours du Ramadan, est meilleure que mille mois. Passer cette nuit en prière et en adoration à La Mecque est une opportunité inestimable.</p>

        <h3>L'atmosphère spirituelle</h3>
        <p>La Mecque et Médine vivent au rythme du Ramadan avec une intensité spirituelle exceptionnelle. Les mosquées sont pleines de fidèles en prière, les nuits sont animées par les prières de Tarawih et les invocations. L'atmosphère est unique et profondément émouvante.</p>

        <h2>Les défis de la Omra en Ramadan</h2>

        <h3>L'affluence exceptionnelle</h3>
        <p>Pendant le Ramadan, des millions de musulmans du monde entier viennent accomplir la Omra. Les mosquées sont bondées, surtout pendant les dix derniers jours. Il faut s'attendre à une foule dense et à des déplacements plus difficiles.</p>

        <h3>La fatigue physique</h3>
        <p>Jeûner et accomplir les rites de la Omra demande beaucoup d'énergie. La chaleur, la foule et les longues heures de prière peuvent être éprouvantes, surtout en fin de journée.</p>

        <h3>La gestion du jeûne</h3>
        <p>Accomplir les rites en jeûnant demande une bonne organisation :</p>
        <ul>
          <li>Hydratez-vous bien entre l'Iftar et le Suhoor</li>
          <li>Mangez des aliments qui libèrent l'énergie lentement</li>
          <li>Évitez les efforts physiques intenses pendant la journée</li>
          <li>Privilégiez la Omra la nuit quand il fait plus frais</li>
        </ul>

        <h2>Organiser sa Omra en Ramadan</h2>

        <h3>Quand partir ?</h3>
        <ul>
          <li><strong>Début du Ramadan :</strong> Moins de monde, plus facile pour accomplir les rites.</li>
          <li><strong>Milieu du Ramadan :</strong> Affluence modérée, bonne période.</li>
          <li><strong>Dix derniers jours :</strong> Affluence maximale, mais possibilité de passer Laylat al-Qadr à La Mecque.</li>
        </ul>

        <h3>Réserver à l'avance</h3>
        <p>Les hébergements, les transports et les visas sont très demandés pendant le Ramadan. Réservez plusieurs mois à l'avance pour garantir votre place et obtenir de meilleurs tarifs.</p>

        <h3>Choisir son hébergement</h3>
        <p>Privilégiez un hôtel proche de la mosquée pour limiter les déplacements, surtout si vous voyagez avec des personnes âgées ou des enfants. La proximité vous permettra de vous reposer entre les prières et les rites.</p>

        <h2>Vivre le Ramadan à La Mecque et Médine</h2>

        <h3>L'Iftar (rupture du jeûne)</h3>
        <p>Partager l'Iftar dans l'enceinte des mosquées sacrées est une expérience inoubliable. Des milliers de fidèles rompent le jeûne ensemble, offrant un spectacle de fraternité et de générosité. De nombreuses organisations distribuent des repas gratuits.</p>

        <h3>Les prières de Tarawih</h3>
        <p>Les prières de Tarawih à La Mecque et à Médine sont particulièrement émouvantes. La récitation du Coran par les imams, la beauté des voix et l'unité des fidèles créent une atmosphère spirituelle unique.</p>

        <h3>Les dix derniers jours</h3>
        <p>Les dix derniers jours du Ramadan sont les plus intenses. Les mosquées sont pleines jour et nuit. Beaucoup de fidèles pratiquent l'I'tikaf (retraite spirituelle) dans la mosquée, se consacrant entièrement à l'adoration.</p>

        <h2>Conseils pratiques pour la Omra en Ramadan</h2>

        <h3>Avant le départ</h3>
        <ul>
          <li>Consultez votre médecin pour vérifier que vous êtes apte à jeûner et à faire des efforts physiques</li>
          <li>Habitude votre corps au jeûne quelques semaines avant le départ</li>
          <li>Préparez des vêtements légers et confortables</li>
          <li>Emportez des compléments alimentaires si nécessaire (vitamines, etc.)</li>
        </ul>

        <h3>Pendant le séjour</h3>
        <ul>
          <li>Buvez beaucoup d'eau entre l'Iftar et le Suhoor (au moins 2 litres)</li>
          <li>Mangez des dattes et des fruits pour faire le plein d'énergie</li>
          <li>Évitez les aliments trop gras ou trop sucrés</li>
          <li>Reposez-vous pendant la journée si possible</li>
          <li>Utilisez un brumisateur pour vous rafraîchir</li>
          <li>Portez des vêtements légers et de couleur claire</li>
        </ul>

        <h3>Gérer la foule</h3>
        <ul>
          <li>Évitez les heures de pointe si possible</li>
          <li>Utilisez les étages supérieurs de la mosquée, souvent moins bondés</li>
          <li>Fixez des points de rendez-vous en cas de séparation</li>
          <li>Soyez patient et indulgent avec les autres</li>
        </ul>

        <div class="spiritual-tip">
          <h4>🌟 Conseil spirituel</h4>
          <p>Profitez de votre séjour pour multiplier les actes d'adoration : prières surérogatoires, lecture du Coran, invocations, aumônes. Chaque instant passé dans ces lieux sacrés est une opportunité de se rapprocher de Dieu.</p>
        </div>

        <h2>Témoignages</h2>

        <div class="testimonial">
          <p>"J'ai accompli la Omra pendant les dix derniers jours du Ramadan l'année dernière. C'était l'expérience la plus intense de ma vie. La nuit du 27, j'ai senti une paix indescriptible. Je n'oublierai jamais ces moments." - Fatima, 42 ans</p>
        </div>

        <div class="testimonial">
          <p>"C'était physique-ment éprouvant, mais spirituellement incroyable. Voir des milliers de personnes jeûner et prier ensemble m'a rappelé la force de notre communauté." - Ahmed, 35 ans</p>
        </div>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>La Omra pendant le Ramadan est une opportunité spirituelle exceptionnelle. Malgré les défis physiques et logistiques, l'expérience en vaut la peine. Que vous puissiez ou non y aller, rappelez-vous que l'essentiel est la sincérité de votre intention et votre désir de vous rapprocher de Dieu. Qu'Allah nous permette à tous de vivre cette expérience unique.</p>
        </div>
      `,
      image: "assets/blog-medina.jpg",
      category: "Témoignages",
      date: "25 Janvier 2026",
      readTime: "9 min",
      views: 11200,
      likes: 987,
      comments: 156,
      featured: false,
      author: {
        name: "Amina Said",
        avatar: "assets/author-5.jpg",
        role: "Blogueuse voyage"
      },
      tags: ["Ramadan", "Omra", "Spiritualité", "Témoignage"]
    },
    {
      id: 6,
      title: "Les lieux incontournables à visiter à La Mecque et Médine",
      excerpt: "Au-delà des rituels, découvrez les sites historiques et culturels à ne pas manquer lors de votre séjour aux Lieux Saints.",
      content: `
        <div class="article-intro">
          <p>La Mecque et Médine ne se limitent pas aux mosquées sacrées. Ces villes regorgent de sites historiques et spirituels qui méritent une visite. Voici une sélection des lieux incontournables à découvrir lors de votre séjour.</p>
        </div>

        <h2>À La Mecque</h2>

        <h3>1. La Mosquée Sacrée (Al-Masjid al-Haram)</h3>
        <p>Bien sûr, c'est le cœur de La Mecque. Mais au-delà de la Kaaba, la mosquée recèle de nombreux trésors :</p>
        <ul>
          <li><strong>La Pierre Noire (Al-Hajar al-Aswad) :</strong> Située à l'angle est de la Kaaba, embrasser la Pierre Noire est une sunna, mais il n'est pas obligatoire de la toucher vu la foule.</li>
          <li><strong>Le Maqam Ibrahim :</strong> La station d'Abraham, une petite structure en verre près de la Kaaba.</li>
          <li><strong>Le puits de Zamzam :</strong> Situé dans le sous-sol de la mosquée, on peut y boire l'eau bénite.</li>
          <li><strong>Les toits :</strong> Offrent une vue imprenable sur la Kaaba et sont souvent moins bondés.</li>
        </ul>

        <h3>2. La grotte de Hira</h3>
        <p>Située sur le mont Jabal al-Nour (Mont de la Lumière), cette grotte est l'endroit où le Prophète Muhammad ﷺ recevait les premières révélations du Coran. L'ascension est assez difficile (environ 1h30), mais la vue et l'émotion en valent la peine.</p>

        <div class="visit-tip">
          <h4>🧗 Conseil de visite</h4>
          <p>Partez tôt le matin pour éviter la chaleur et la foule. Portez de bonnes chaussures de marche et emportez de l'eau.</p>
        </div>

        <h3>3. La grotte de Thawr</h3>
        <p>Située sur le mont Thawr, cette grotte a abrité le Prophète ﷺ et Abu Bakr pendant leur émigration vers Médine. L'ascension est également difficile, mais chargée d'histoire.</p>

        <h3>4. Le cimetière d'Al-Ma'la</h3>
        <p>C'est le cimetière de La Mecque, où reposent de nombreux compagnons du Prophète et membres de sa famille, dont Khadija, sa première épouse.</p>

        <h3>5. Mina</h3>
        <p>À environ 5 km de La Mecque, Mina est célèbre pour ses tentes et pour le rituel de la lapidation des stèles pendant le Hajj. En dehors du Hajj, c'est un lieu paisible qui permet de comprendre l'organisation du pèlerinage.</p>

        <h3>6. Muzdalifah</h3>
        <p>Entre Mina et Arafat, Muzdalifah est l'endroit où les pèlerins passent la nuit pendant le Hajj. C'est aussi là qu'on ramasse les cailloux pour la lapidation.</p>

        <h3>7. La plaine d'Arafat</h3>
        <p>Le lieu le plus important du Hajj, où les pèlerins passent la journée du 9 Dhul-Hijjah en prière et en invocation. Le mont de la Miséricorde (Jabal al-Rahma) se trouve au milieu de la plaine.</p>

        <h3>8. Le musée de La Mecque</h3>
        <p>Le musée de La Mecque, situé dans le palais historique d'Al-Zaher, présente l'histoire de la ville sainte et de l'Islam à travers des artefacts et des expositions.</p>

        <h2>À Médine</h2>

        <h3>1. La Mosquée du Prophète (Al-Masjid an-Nabawi)</h3>
        <p>Outre la Rawdah et la tombe du Prophète, ne manquez pas :</p>
        <ul>
          <li><strong>Le Mihrab :</strong> La niche indiquant la direction de la prière.</li>
          <li><strong>Le Minbar :</strong> La chaire d'où le Prophète prononçait ses sermons.</li>
          <li><strong>Les colonnes historiques :</strong> Chaque colonne a une histoire (colonne d'Abu Lubabah, colonne de l'Émir des gardes, etc.).</li>
          <li><strong>La bibliothèque :</strong> Riche en manuscrits anciens.</li>
        </ul>

        <h3>2. La Mosquée Quba</h3>
        <p>C'est la première mosquée construite dans l'histoire de l'Islam. Le Prophète ﷺ a dit : "Quiconque se purifie chez lui puis vient prier à la mosquée de Quba aura la récompense d'une Omra."</p>

        <h3>3. La Mosquée des deux Qiblas (Masjid al-Qiblatayn)</h3>
        <p>C'est ici que la direction de la prière a été changée de Jérusalem vers La Mecque. La mosquée a deux mihrabs en souvenir de cet événement.</p>

        <h3>4. Le mont Uhud</h3>
        <p>Site de la célèbre bataille d'Uhud. Visitez le champ de bataille et la tombe des martyrs, dont Hamza, l'oncle du Prophète. Le Prophète ﷺ a dit : "Uhud est une montagne qui nous aime et que nous aimons."</p>

        <h3>5. Le cimetière d'Al-Baqi'</h3>
        <p>Le principal cimetière de Médine, où reposent des milliers de compagnons et membres de la famille du Prophète, dont les épouses du Prophète, sa fille Fatima, et les califes Othman et Hassan.</p>

        <h3>6. La Mosquée Al-Ghamama</h3>
        <p>Construite à l'endroit où le Prophète ﷺ aurait prié pour la pluie. Elle est située près de la Mosquée du Prophète.</p>

        <h3>7. Les sept mosquées</h3>
        <p>Un complexe de petites mosquées commémorant la bataille du Fossé (Khandaq), dont la mosquée d'Al-Fath (la plus grande).</p>

        <h3>8. Le puits de Bir Uthman</h3>
        <p>Un puits acheté par le calife Othman et offert à la communauté. On peut encore y puiser de l'eau.</p>

        <h3>9. La ferme de dattes</h3>
        <p>Médine est célèbre pour ses dattes (Ajwa). Visitez une ferme pour découvrir les différentes variétés et acheter des dattes fraîches.</p>

        <h3>10. Le musée de Médine</h3>
        <p>Le musée Dar Al Madinah présente l'histoire et le patrimoine de Médine à travers des maquettes, des artefacts et des expositions interactives.</p>

        <h2>Organiser ses visites</h2>

        <h3>Durée recommandée</h3>
        <ul>
          <li><strong>La Mecque :</strong> 3-4 jours pour les sites principaux</li>
          <li><strong>Médine :</strong> 3-4 jours pour les sites principaux</li>
        </ul>

        <h3>Transports</h3>
        <ul>
          <li><strong>Taxi :</strong> Le moyen le plus simple pour se déplacer, négociez le prix avant de partir.</li>
          <li><strong>Bus :</strong> Des bus circulent entre les principaux sites.</li>
          <li><strong>Applications :</strong> Uber et Careem fonctionnent dans les deux villes.</li>
        </ul>

        <h3>Meilleurs moments</h3>
        <ul>
          <li>Tôt le matin (avant 10h) pour éviter la chaleur et la foule</li>
          <li>En fin d'après-midi (après 16h)</li>
          <li>Évitez les heures de prière pour les sites bondés</li>
        </ul>

        <div class="conclusion-box">
          <h4>✨ Conclusion</h4>
          <p>Visiter ces lieux historiques permet de mieux comprendre l'histoire de l'Islam et de se connecter spirituellement aux événements qui ont façonné notre foi. Prenez le temps de découvrir ces sites, de méditer et d'invoquer Dieu. Chaque lieu a une histoire à raconter et une leçon à transmettre.</p>
        </div>
      `,
      image: "assets/blog-sai.jpg",
      category: "Lieux Saints",
      date: "20 Janvier 2026",
      readTime: "11 min",
      views: 8900,
      likes: 678,
      comments: 89,
      featured: false,
      author: {
        name: "Youssef Ibrahim",
        avatar: "assets/author-6.jpg",
        role: "Historien et guide"
      },
      tags: ["La Mecque", "Médine", "Sites historiques", "Tourisme"]
    },
  ];

  videos: Video[] = [
    {
      id: 1,
      title: "Comment effectuer la Omra - Guide complet étape par étape",
      description: "Apprenez les étapes essentielles de la Omra avec ce guide vidéo détaillé. De l'arrivée à La Mecque jusqu'au dernier rituel, suivez ce tutoriel pour accomplir votre pèlerinage en toute sérénité.",
      thumbnail: "https://img.youtube.com/vi/FRIRp3dtkmo/maxresdefault.jpg",
      duration: "15:24",
      videoUrl: "https://www.youtube.com/watch?v=FRIRp3dtkmo",
      videoId: "FRIRp3dtkmo",
      channelName: "Omra TV",
      channelIcon: "assets/youtube-channel-1.jpg",
      channelSubscribers: "245K abonnés",
      views: 45000,
      likes: 3200,
      comments: 450,
      date: "Janvier 2026",
      category: "Guide Omra",
      tags: ["Omra", "Guide", "Tutoriel", "Rituels"]
    },
    {
      id: 2,
      title: "Visite guidée de la Mosquée du Prophète à Médine",
      description: "Découvrez l'histoire fascinante et l'architecture magnifique de la Mosquée du Prophète ﷺ à Médine, l'un des lieux les plus sacrés de l'Islam. Une visite immersive de 20 minutes.",
      thumbnail: "https://img.youtube.com/vi/XUoGYYtwWrY/maxresdefault.jpg",
      duration: "18:45",
      videoUrl: "https://www.youtube.com/watch?v=XUoGYYtwWrY",
      videoId: "XUoGYYtwWrY",
      channelName: "Voyage Spirituel",
      channelIcon: "assets/youtube-channel-2.jpg",
      channelSubscribers: "180K abonnés",
      views: 32000,
      likes: 2800,
      comments: 320,
      date: "Février 2026",
      category: "Lieux Saints",
      tags: ["Médine", "Mosquée du Prophète", "Visite guidée", "Histoire"]
    },
    {
      id: 3,
      title: "Les invocations essentielles pendant la Omra",
      description: "Apprenez les douas (invocations) à réciter pendant chaque étape de votre pèlerinage. Un guide spirituel complet avec prononciation, traduction et explications.",
      thumbnail: "https://img.youtube.com/vi/3LbWQ97n0Z4/maxresdefault.jpg",
      duration: "12:20",
      videoUrl: "https://www.youtube.com/watch?v=3LbWQ97n0Z4",
      videoId: "3LbWQ97n0Z4",
      channelName: "Apprendre l'Islam",
      channelIcon: "assets/youtube-channel-3.jpg",
      channelSubscribers: "320K abonnés",
      views: 28000,
      likes: 2100,
      comments: 280,
      date: "Mars 2026",
      category: "Guide Omra",
      tags: ["Invocations", "Douas", "Omra", "Spiritualité"]
    },
    {
      id: 4,
      title: "Préparer sa première Omra : Guide pratique",
      description: "Tout ce que vous devez savoir avant de partir : documents, bagages, santé, logement, transports. Un guide complet pour les pèlerins débutants.",
      thumbnail: "Mecca .jpg",
      duration: "22:10",
      videoUrl: "https://youtu.be/EYrTFP3mjVs?si=3HPJzV90AZe-EweX",
      videoId: "FRIRp3dtkmo",
      channelName: "Conseils Voyage",
      channelIcon: "assets/youtube-channel-4.jpg",
      channelSubscribers: "150K abonnés",
      views: 18000,
      likes: 1500,
      comments: 180,
      date: "Avril 2026",
      category: "Conseils pratiques",
      tags: ["Préparation", "Conseils", "Voyage", "Débutants"]
    },
    {
      id: 5,
      title: "Les 10 erreurs à éviter pendant la Omra",
      description: "Évitez les pièges courants et les erreurs que font souvent les pèlerins. Des conseils pratiques pour que votre Omra soit acceptée et sans encombre.",
      thumbnail: "Guide complet pour bien se préparer à la Omra - Le petit pèlerinage.jpg",
      duration: "14:35",
      videoUrl: "https://youtu.be/0dTAmmzg8cg?si=Ktfotf6VlCYQA9Gw",
      videoId: "XUoGYYtwWrY",
      channelName: "Omra TV",
      channelIcon: "assets/youtube-channel-1.jpg",
      channelSubscribers: "245K abonnés",
      views: 22000,
      likes: 1900,
      comments: 210,
      date: "Mai 2026",
      category: "Conseils pratiques",
      tags: ["Erreurs", "Pièges", "Conseils", "Pratique"]
    },
    {
      id: 6,
      title: "Témoignage : Ma première Omra en Ramadan",
      description: "Découvrez le témoignage émouvant d'une pèlerine qui a accompli la Omra pendant le mois sacré du Ramadan. Ses impressions, ses émotions et ses conseils.",
      thumbnail: "téléchargement (2).jpg",
      duration: "16:50",
      videoUrl: "https://youtu.be/MIpEVFOHxdM?si=SchvhHz3KWp6CVvW",
      videoId: "3LbWQ97n0Z4",
      channelName: "Témoignages",
      channelIcon: "assets/youtube-channel-5.jpg",
      channelSubscribers: "95K abonnés",
      views: 15000,
      likes: 1300,
      comments: 150,
      date: "Juin 2026",
      category: "Témoignages",
      tags: ["Témoignage", "Ramadan", "Expérience", "Émotion"]
    },
    {
      id: 7,
      title: "Les secrets de Zamzam : Histoire et bienfaits",
      description: "Découvrez l'histoire miraculeuse de la source de Zamzam, ses propriétés uniques et ses bienfaits spirituels et physiques.",
      thumbnail: "Zam Zam water.jpg",
      duration: "11:15",
      videoUrl: "https://youtu.be/Q8MpROOr_i8?si=3ElloJTjxtXYP_8i",
      videoId: "FRIRp3dtkmo",
      channelName: "Histoires Islamiques",
      channelIcon: "assets/youtube-channel-6.jpg",
      channelSubscribers: "420K abonnés",
      views: 35000,
      likes: 3100,
      comments: 380,
      date: "Juillet 2026",
      category: "Lieux Saints",
      tags: ["Zamzam", "Miracle", "Histoire", "Bienfaits"]
    },
    {
      id: 8,
      title: "Médine : La ville du Prophète ﷺ",
      description: "Une exploration complète de Médine, son histoire, ses lieux saints et son atmosphère spirituelle unique. Un voyage au cœur de la cité du Prophète.",
      thumbnail: "هلال ذي الحجة 💚.jpg",
      duration: "25:30",
      videoUrl: "https://youtu.be/-0JJWMEPr90?si=qZLiLbSzrBGSsc9u",
      videoId: "XUoGYYtwWrY",
      channelName: "Voyage Spirituel",
      channelIcon: "assets/youtube-channel-2.jpg",
      channelSubscribers: "180K abonnés",
      views: 29000,
      likes: 2600,
      comments: 310,
      date: "Août 2026",
      category: "Lieux Saints",
      tags: ["Médine", "Prophète", "Histoire", "Spiritualité"]
    },
  ];

  constructor(
    private router: Router, 
    private alertController: AlertController,
    private modalController: ModalController,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {}

  get filteredArticles(): Article[] {
    if (this.activeCategory === "Vidéos") {
      return [];
    }
    return this.articles.filter(article => {
      const matchCat = this.activeCategory === "Tous" || article.category === this.activeCategory;
      const matchSearch = this.searchQuery === "" ||
        article.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }

  get filteredVideos(): Video[] {
    if (this.activeCategory !== "Vidéos" && this.activeCategory !== "Tous") {
      return this.videos.filter(video => video.category === this.activeCategory);
    }
    return this.videos.filter(video => {
      const matchSearch = this.searchQuery === "" ||
        video.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        video.description.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchSearch;
    });
  }

  get featuredArticles(): Article[] {
    return this.articles.filter(article => article.featured);
  }

  selectArticle(article: Article): void {
    this.selectedArticle = article;
    window.scrollTo(0, 0);
  }

  goBack(): void {
    this.selectedArticle = null;
    this.selectedVideo = null;
  }

  resetFilters(): void {
    this.searchQuery = "";
    this.activeCategory = "Tous";
  }

  formatViews(views: number): string {
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'k';
    }
    return views.toString();
  }

  formatNumber(num: number): string {
    return num.toLocaleString();
  }

  playVideo(video: Video): void {
    this.selectedVideo = video;
    window.scrollTo(0, 0);
  }

  closeVideo(): void {
    this.selectedVideo = null;
  }

  getYouTubeEmbedUrl(videoId: string): SafeResourceUrl {
    const url = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  async shareArticle(article: Article): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Partager',
      message: `Lien de l'article copié : ${article.title}`,
      buttons: ['OK']
    });
    await alert.present();
  }

  async likeArticle(article: Article): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Succès',
      message: 'Article ajouté à vos favoris',
      buttons: ['OK']
    });
    await alert.present();
  }

  async commentArticle(article: Article): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Commentaires',
      message: 'Fonctionnalité de commentaires bientôt disponible',
      buttons: ['OK']
    });
    await alert.present();
  }

  async shareVideo(video: Video): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Partager',
      message: `Lien de la vidéo copié : ${video.title}`,
      buttons: ['OK']
    });
    await alert.present();
  }

  async likeVideo(video: Video): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Succès',
      message: 'Vidéo ajoutée à vos favoris',
      buttons: ['OK']
    });
    await alert.present();
  }

  async commentVideo(video: Video): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Commentaires',
      message: 'Fonctionnalité de commentaires bientôt disponible',
      buttons: ['OK']
    });
    await alert.present();
  }

  async subscribeChannel(channelName: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Abonnement',
      message: `Vous êtes maintenant abonné à ${channelName}`,
      buttons: ['OK']
    });
    await alert.present();
  }

  openInYouTube(videoId: string): void {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  }

  getCategoryIcon(category: string): string {
    switch(category) {
      case 'Guide Omra': return 'book-outline';
      case 'Lieux Saints': return 'location-outline';
      case 'Conseils pratiques': return 'bulb-outline';
      case 'Témoignages': return 'chatbubble-outline';
      case 'Vidéos': return 'play-outline';
      case 'Actualités': return 'newspaper-outline';
      default: return 'document-text-outline';
    }
  }

  getCategoryColor(category: string): string {
    switch(category) {
      case 'Guide Omra': return '#1e3c72';
      case 'Lieux Saints': return '#0A5C36';
      case 'Conseils pratiques': return '#b8860b';
      case 'Témoignages': return '#9c27b0';
      case 'Vidéos': return '#e91e63';
      case 'Actualités': return '#ff5722';
      default: return '#64748b';
    }
  }
}