import type { ResumeProse } from './schema.ts';

export const tr: ResumeProse = {
  position: 'Turkish Technology’de Senior Associate Developer',
  location: 'İstanbul, Türkiye',
  summary:
    'Backend ve kurumsal yazılım geliştirmede on yılı aşkın deneyime sahip kıdemli yazılım geliştiriciyim; hâlen Turkish Technology’de Senior Associate Developer olarak çalışıyorum. Bankacılık (kredi tahsis, nakit yönetimi) ve havacılık alanlarında, ağırlıklı olarak Java ve Spring, C# ve .NET, Kafka, Couchbase ve ilişkisel veritabanlarıyla çalıştım. Yapay zekâ destekli kodlama araçlarını ({aiTools}) ve ajan tabanlı iş akışlarını günlük geliştirme sürecime katarak problem çözme, kod iyileştirme ve testi hızlandırıyor, mühendislik standartlarından ve insan denetiminden ödün vermiyorum.',

  roles: {
    turkishTechnology: {
      title: 'Senior Associate Developer',
      context: 'Türk Hava Yolları’nın teknoloji şirketi',
      location: 'İstanbul',
      summary: 'Trophy ekibinde, Trophy v2 projesinin backend geliştirmesinde görev alıyorum.',
      highlights: [
        'Verilerini Couchbase’de tutan ve Kafka üzerinden mesajlaşan Spring uygulamaları geliştiriyorum.',
        'Bu uygulamaları Red Hat OpenShift üzerinde devreye alıyorum.',
        'Proje çalışmalarının yanı sıra domain ekibine destek veriyorum.',
        'Yapay zekâ destekli araçları araştırma, kod iyileştirme, test üretimi ve kod incelemede her gün kullanıyorum; her değişikliği bir insan doğruluyor.',
        'Ekibe Haziran 2023’te danışman kıdemli yazılım geliştirici olarak katıldım.',
      ],
    },
    ibtech: {
      title: 'Application Engineer',
      context: 'QNB Finansbank’ın teknoloji iştiraki',
      location: 'İstanbul',
      summary: 'Nakit Yönetimi ekibinde kıdemli yazılım geliştirici olarak backend tarafında çalıştım.',
      highlights: [
        'QNB Finansbank müşterilerinin ödemelerini yönettiği Finans Yıldızı web uygulamasına katkı sağladım.',
        'Uygulamanın frontend’ini besleyen RESTful servisleri Java ve Spring ile, Microsoft SQL Server üzerinde geliştirdim.',
        'Aynı ekip için C# ve .NET uygulamaları geliştirdim.',
        'Web projelerinin yanı sıra domain ekibine destek verdim.',
      ],
    },
    turkiyeFinans: {
      title: 'Yazılım Uzmanı',
      context: 'Katılım bankası',
      location: 'İstanbul',
      summary: 'Kredi tahsis ve teminat ekibinde, Agile / Scrum ile çalışan bir geliştiriciydim.',
      highlights: [
        'Kredi tahsis modülünü yeni banka politikaları ve iş birimlerinin talepleri doğrultusunda yenileyen, yaklaşık kırk kişilik Underwriting Utilization projesinde yer aldım.',
        'Bu projenin risk analizi bölümünü geliştirdim.',
        'Corporate Credits Utilization projesinde görev aldım.',
        'C# ve .NET ile masaüstü uygulamaları tasarlayıp geliştirdim.',
      ],
    },
    tokmak: {
      title: 'Full-Stack Developer (Stajyer)',
      context: 'Teknoloji şirketi',
      location: 'Mersin',
      summary: 'Hem frontend hem backend geliştirmeyi kapsayan tam zamanlı staj.',
      highlights: [
        'Çiftçilerin düzenli sulama ödemelerini kredi kartıyla çevrim içi yapmasını sağlayan Payment Module web uygulamasını geliştirdim.',
        'Backend’i Java, Spring MVC, Hibernate ve MySQL ile yazdım; ödeme altyapısında Stripe API’sini kullandım.',
        'Frontend’i HTML, CSS, Bootstrap, JavaScript ve jQuery ile hazırladım.',
      ],
    },
  },

  skills: {
    programming: 'Programlama dilleri',
    backend: 'Backend ve framework’ler',
    integration: 'Mesajlaşma ve entegrasyon',
    data: 'Veritabanları',
    cloud: 'Bulut ve teslimat',
    observability: 'Gözlemlenebilirlik',
    testing: 'Test ve API araçları',
    web: 'Web frontend',
    tools: 'Araçlar ve çalışma biçimi',
    ai: 'Yapay zekâ araçları',
    explored: 'Ayrıca ilgilendiklerim',
  },

  terms: {
    restServices: 'RESTful servisler',
    soapServices: 'SOAP servisleri',
    messageQueues: 'Mesaj kuyrukları',
    eventDriven: 'Olay güdümlü mesajlaşma',
    smartContracts: 'Akıllı sözleşmeler',
    androidDevelopment: 'Android geliştirme',
  },

  ai: {
    name: 'Yapay zekâ destekli yazılım mühendisliği',
    intro:
      'Yapay zekâ destekli kodlama araçlarını her iş günü daha hızlı araştırmak, taslak çıkarmak ve kontrol etmek için kullanıyorum. Tasarım kararları, inceleme ve sorumluluk ise bende.',
    stages: [
      {
        title: 'Koddan önce',
        items: ['Araştırma ve teknik problem çözme', 'Mimari seçeneklerin incelenmesi', 'Hızlı prototipleme'],
      },
      {
        title: 'Kod yazarken',
        items: [
          'Ajan tabanlı kodlama iş akışları ve prompt mühendisliği',
          'Kod üretimi ve refactoring',
          'Hata ayıklama ve sorun giderme',
          'Tekrarlayan geliştirici işlerinin otomasyonu',
        ],
      },
      {
        title: 'Canlıya çıkmadan önce',
        items: ['Birim ve entegrasyon testi üretimi', 'Yapay zekâ destekli kod inceleme', 'Teknik dokümantasyon'],
      },
    ],
    principle: 'Araç ne üretirse üretsin, onu bir insan okur, test eder ve sorumluluğunu üstlenir.',
  },

  projects: {
    satir: {
      kind: 'Açık kaynak',
      description: 'Web sayfalarında çift tıkladığınız kelimenin anlamını gösteren ve kelimeyi defterinize kaydeden bir Chrome eklentisi.',
      detail:
        'Bir yazıyı okurken sözlüğe bakmak için sekme değiştirmeniz gerekmez. Satır kelimeleri tarayıcıda saklar. Hesap açmadan defterinizi kullanabilir, dilerseniz üyelikle cihazlarınız arasında eşitleyebilirsiniz.',
    },
    courierTracker: {
      kind: 'Açık kaynak',
      description: 'Hareket hâlindeki kuryeleri izleyen ve bir mağazaya vardıklarında bunu kaydeden bir REST API.',
      detail:
        'Kuryeler konumlarını sürekli bildiriyor. Asıl zorluk, bunun ne zaman varış sayılacağına karar vermek ve aynı varışı iki kez saymamak. Her mağaza konum olaylarını dinliyor, jeodezik mesafeyi ölçüyor ve yalnızca ayarlanabilir bir yarıçap ile zaman aralığı içindeki girişi kaydediyor.',
    },
    solutionCube: {
      kind: 'Freelance müşteri projesi',
      description: 'Fabrika sensör verilerini müşterinin kendi veritabanına taşıyan zamanlanmış bir servis.',
      detail:
        'SolutionCube, fabrikalarda kiralık sensörlerle verimlilik analizi yapıyor; alarm, sıcaklık ve enerji ölçümleri ise sensör sağlayıcısının sisteminde duruyordu. Bu servis ölçümleri her gün sağlayıcının API’sinden toplayıp MongoDB Atlas’a kaydediyor.',
    },
    website: {
      name: 'Bu web sitesi',
      kind: 'Açık kaynak',
      description: 'Tek bir tipli veri kaynağından üretilen iki dilli bir site ve dört özgeçmiş dosyası.',
      detail:
        'Gereksinimlerini ben belirledim, Claude Code ile hayata geçirildi; yukarıda anlattığım yaklaşımın çalışan bir örneği. Her değişiklik yayımlanmadan önce tip kontrolünden, gerçek tarayıcı testlerinden ve kişisel veri taramasından geçiyor.',
    },
  },

  education: {
    university: {
      school: 'Yıldız Teknik Üniversitesi',
      degree: 'Bilgisayar Mühendisliği, Lisans',
      location: 'İstanbul',
      note: 'Bitirme projesi: metinleri makine öğrenmesi yöntemleriyle olumlu veya olumsuz olarak sınıflandıran, Java ile yazılmış masaüstü uygulaması Text Analyzer.',
    },
    highSchool: {
      school: 'Yusuf Kalkavan Anadolu Lisesi',
      degree: 'Fen Bilimleri',
      location: 'Mersin',
    },
  },

  languages: [
    { name: 'Türkçe', level: 'Ana dil' },
    { name: 'İngilizce', level: 'B2' },
  ],
  interests: 'Fotoğrafçılık, fitness ve sağlıklı yaşam',
};
