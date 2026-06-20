import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  tr: {
    translation: {
      navbar: {
        discover: "Keşfet",
        mood: "Ne İzlesem?",
        party: "Watch Party",
        quiz: "Quiz",
        leaderboard: "Sıralama",
        profile: "Profilim",
        login: "Giriş Yap"
      },
      home: {
        welcome: "Hoş Geldin",
        guest: "Misafir",
        desc: "Bugün ne izleyeceğine karar veremedin mi? Ruh haline göre film bulabilir, arkadaşınla ortak film seçebilir veya film kültürünü test edebilirsin.",
        mood_title: "Ne İzlesem?",
        mood_desc: "Bugün nasıl hissediyorsun? Ruh haline uygun filmleri anında bul.",
        mood_btn: "Hemen Bul",
        party_title: "Watch Party",
        party_desc: "Arkadaşlarınla odaya gir, beraber kaydır ve aynı filmi seçtiğinde eşleş!",
        party_btn: "Oda Kur / Katıl",
        quiz_title: "Film Quiz",
        quiz_desc: "Sinema kültürüne güveniyor musun? Rozetleri topla ve sıralamada yüksel.",
        quiz_btn: "Teste Başla"
      },
      discover: {
        title: "Filmleri Keşfet",
        desc: "Sola kaydırarak geç, Sağa kaydırarak İzleme Listene ekle!",
        loading: "Yükleniyor...",
        empty: "Filmler yükleniyor...",
        login_alert: "Listeye eklemek için giriş yapmalısın!",
        reload_alert: "Bu listedeki filmler bitti, yenileniyor..."
      },
      mood: {
        title: "Bugün Nasıl Hissediyorsun?",
        desc: "Ruh halini seç, sana en uygun filmleri bulalım.",
        ai_title: "🤖 AI Film Asistanı",
        ai_placeholder: "Bana nasıl bir film istediğini yaz... (Örn: bol uzay içeren 2014 yapımı film)",
        ai_btn: "Bul",
        ai_loading: "Aranıyor...",
        searching: "Filmler aranıyor... 🍿",
        no_image: "Görsel Yok",
        trailer: "Fragman İzle",
        login_alert: "Lütfen önce giriş yapın.",
        added_watch: "Listeye Eklendi!",
        added_history: "İzlediklerime Eklendi!"
      },
      party: {
        join_title: "Watch Party Odasına Katıl",
        join_desc: "Ortak bir oda kodu belirleyin ve arkadaşınızla aynı odaya girin.",
        join_placeholder: "Oda Kodu (örn: oda123)",
        join_btn: "Odaya Katıl",
        room: "Oda",
        people: "Kişi",
        match_title: "🎉 Eşleşme Bulundu! 🎉",
        match_desc: "İkiniz de bu filmi beğendiniz! Bu akşam bunu izliyorsunuz.",
        match_add: "Listeme Ekle ve Devam Et",
        match_continue: "Sadece Devam Et",
        chat_title: "Oda Sohbeti",
        chat_placeholder: "Mesaj yaz...",
        chat_send: "Gönder"
      },
      leaderboard: {
        title: "Global Liderlik Tablosu",
        empty: "Henüz kaydedilmiş skor yok. İlk sen ol!",
        col_user: "Kullanıcı",
        col_cat: "Kategori",
        col_score: "Puan"
      },
      quiz: {
        title: "🎬 Sinema Quiz'ine Hoş Geldin!",
        desc: "Sinema bilginizi test etmeye hazır mısın? 10 soru seni bekliyor.",
        start_btn: "Quiz'e Başla",
        question: "Soru",
        result_title: "Quiz Tamamlandı! 🎉",
        result_score: "Toplam Puanın",
        result_retry: "Tekrar Çöz"
      },
      profile: {
        welcome: "Hoş Geldin,",
        desc: "Kişisel Film Koleksiyonun",
        logout: "Çıkış Yap",
        badges: "Rozetlerin",
        badge1: "Sinema Gurmesi",
        badge1_desc: "Quiz'de 100 puanı geç.",
        badge2: "Koleksiyoner",
        badge2_desc: "İzleme listene 5 film ekle.",
        badge3: "Sosyal Kelebek",
        badge3_desc: "İzlediklerine en az 1 film ekle.",
        tab_watch: "📌 Daha Sonra İzle",
        tab_history: "👁️ İzlediklerim",
        empty_list: "Bu liste şu an boş. Mood Finder'dan film ekleyebilirsin!",
        remove: "Listeden Çıkar"
      },
      login: {
        title: "Giriş Yap",
        username: "Kullanıcı Adı",
        password: "Şifre",
        btn: "Giriş Yap",
        no_account: "Hesabın yok mu?",
        register_link: "Hemen Kayıt Ol"
      },
      register: {
        title: "Kayıt Ol",
        username: "Kullanıcı Adı",
        password: "Şifre",
        btn: "Kayıt Ol",
        has_account: "Zaten hesabın var mı?",
        login_link: "Giriş Yap"
      }
    }
  },
  en: {
    translation: {
      navbar: {
        discover: "Discover",
        mood: "Mood Finder",
        party: "Watch Party",
        quiz: "Quiz",
        leaderboard: "Leaderboard",
        profile: "My Profile",
        login: "Login"
      },
      home: {
        welcome: "Welcome",
        guest: "Guest",
        desc: "Can't decide what to watch today? Find movies by your mood, pick a movie with your friend, or test your movie knowledge.",
        mood_title: "Mood Finder",
        mood_desc: "How do you feel today? Find the perfect movies matching your current mood.",
        mood_btn: "Find Now",
        party_title: "Watch Party",
        party_desc: "Join a room with your friends, swipe together and match on a movie! (Tinder style)",
        party_btn: "Create / Join Room",
        quiz_title: "Movie Quiz",
        quiz_desc: "Confident in your cinema knowledge? Collect badges and climb the leaderboard.",
        quiz_btn: "Start Quiz"
      },
      discover: {
        title: "Discover Movies",
        desc: "Swipe Left to pass, Swipe Right to add to Watchlist!",
        loading: "Loading...",
        empty: "Movies are loading...",
        login_alert: "You need to log in to add to your list!",
        reload_alert: "Movies in this list have ended, refreshing..."
      },
      mood: {
        title: "How do you feel today?",
        desc: "Select your mood, let's find the best movies for you.",
        ai_title: "🤖 AI Movie Assistant",
        ai_placeholder: "Tell me what kind of movie you want... (e.g., a 2014 space movie)",
        ai_btn: "Find",
        ai_loading: "Searching...",
        searching: "Searching for movies... 🍿",
        no_image: "No Image",
        trailer: "Watch Trailer",
        login_alert: "Please log in first.",
        added_watch: "Added to Watchlist!",
        added_history: "Added to Watched History!"
      },
      party: {
        join_title: "Join Watch Party Room",
        join_desc: "Set a common room code and join the same room with your friend.",
        join_placeholder: "Room Code (e.g., room123)",
        join_btn: "Join Room",
        room: "Room",
        people: "People",
        match_title: "🎉 Match Found! 🎉",
        match_desc: "You both liked this movie! You are watching this tonight.",
        match_add: "Add to List & Continue",
        match_continue: "Just Continue",
        chat_title: "Room Chat",
        chat_placeholder: "Type a message...",
        chat_send: "Send"
      },
      leaderboard: {
        title: "Global Leaderboard",
        empty: "No scores saved yet. Be the first!",
        col_user: "User",
        col_cat: "Category",
        col_score: "Score"
      },
      quiz: {
        title: "🎬 Welcome to Movie Quiz!",
        desc: "Ready to test your cinema knowledge? 10 questions await you.",
        start_btn: "Start Quiz",
        question: "Question",
        result_title: "Quiz Completed! 🎉",
        result_score: "Total Score",
        result_retry: "Try Again"
      },
      profile: {
        welcome: "Welcome,",
        desc: "Your Personal Movie Collection",
        logout: "Logout",
        badges: "Your Badges",
        badge1: "Cinema Gourmet",
        badge1_desc: "Score over 100 in Quiz.",
        badge2: "Collector",
        badge2_desc: "Add 5 movies to your watchlist.",
        badge3: "Social Butterfly",
        badge3_desc: "Add at least 1 movie to your watched history.",
        tab_watch: "📌 Watch Later",
        tab_history: "👁️ Watched",
        empty_list: "This list is currently empty. You can add movies from Mood Finder!",
        remove: "Remove from List"
      },
      login: {
        title: "Login",
        username: "Username",
        password: "Password",
        btn: "Login",
        no_account: "Don't have an account?",
        register_link: "Register Now"
      },
      register: {
        title: "Register",
        username: "Username",
        password: "Password",
        btn: "Register",
        has_account: "Already have an account?",
        login_link: "Login"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('app_language') || 'tr', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
