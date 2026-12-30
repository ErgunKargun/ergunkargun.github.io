import type { UiText } from './en.ts';

/** Interface text in Turkish. */
export const tr: UiText = {
  meta: {
    title: 'Ergün Kargün: Turkish Technology’de Senior Associate Developer',
    description:
      'İstanbul’da kıdemli yazılım geliştirici. Backend ve kurumsal yazılımda on yılı aşkın deneyim: Java, Spring, Kafka, .NET ve yapay zekâ destekli geliştirme.',
    resumeTitle: 'Ergün Kargün özgeçmişi, Senior Associate Developer',
    resumeDescription:
      'Turkish Technology’de Senior Associate Developer olan yazılım mühendisi Ergün Kargün’ün özgeçmişi. PDF ve Markdown olarak indirilebilir.',
    socialImageAlt: 'Ergün Kargün’ün kısa yatay satırlardan oluşan E< monogramı',
  },

  nav: {
    label: 'Ana menü',
    home: 'Ergün Kargün, ana sayfa',
    skipToContent: 'İçeriğe geç',
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
    about: 'Hakkımda',
    experience: 'Deneyim',
    skills: 'Yetkinlikler',
    projects: 'Projeler',
    resume: 'Özgeçmiş',
    contact: 'İletişim',
  },

  controls: {
    language: 'Dil',
    switchTo: { en: 'İngilizceye geç', tr: 'Türkçeye geç' },
    themeToDark: 'Koyu temaya geç',
    themeToLight: 'Açık temaya geç',
    languageChanged: 'Sayfa artık Türkçe.',
    themeChangedToDark: 'Koyu tema etkin.',
    themeChangedToLight: 'Açık tema etkin.',
    newTab: '(yeni sekmede açılır)',
  },

  hero: {
    greeting: 'Merhaba, ben Ergün.',
    lead: 'Güvenilir yazılım sistemleri geliştiriyor, yapay zekânın bu işi yapma biçimimizi nasıl iyileştirebileceğini araştırıyorum.',
    now: 'Şu an',
    experience: 'Deneyim',
    experienceValue: 'Backend ve kurumsal yazılımda on yılı aşkın süre',
    location: 'Konum',
    message: 'LinkedIn’den Mesaj Gönder',
    download: 'Özgeçmişimi İndir',
    moreFormats: 'Diğer biçimler ve diller',
    scroll: 'Devamı aşağıda',
    figureLabel:
      'Onlarca kısa yatay satırdan oluşan E< monogramı. Her satır kendi başına kayabiliyor ve yeniden yerine dönüyor.',
    figureTitle: 'Nihai tutarlılık.',
    figureText: 'Her satır bağımsız bir akış.',
    figureHint: 'Ne kadar dağıtsanız da yeniden hizalanıyorlar.',
    scatter: 'Satırları dağıt',
  },

  about: {
    title: 'Hakkımda',
    statement: 'On yılı aşkın süredir yazılım geliştiriyorum: çoğunlukla bankalar için, 2023’ten bu yana da havacılık için.',
    paragraphs: [
      'İşim backend. Turkish Technology’de Kafka üzerinden haberleşen, verisini Couchbase’de tutan ve OpenShift üzerinde çalışan Spring uygulamaları geliştiriyorum. Öncesinde yaklaşık altı yıl bankacılık yazılımlarında çalıştım: önce Türkiye Finans’ta kredi tahsis, ardından QNB Finansbank’ın teknoloji şirketi IBTECH’te nakit yönetimi.',
      'Kurumsal sistemler çoğu zaman onları yazan ekipten daha uzun yaşar. Bu yüzden dosyayı benden sonra açacak kişiyi düşünürüm. Önce iş alanını anlamaya çalışır, tasarımı problemin izin verdiği kadar sade tutar, rahatça okunan, test edilen ve değiştirilebilen bir kod bırakmaya özen gösteririm.',
      'Yapay zekâ araçları artık olağan iş günümün bir parçası. Seçenekleri araştırırken, taslak çıkarırken, kodu iyileştirirken ve test yazarken bana hız kazandırıyorlar. Ürettikleri her şey, bir ekip arkadaşımın kodu gibi incelememden geçiyor.',
    ],
    portraitAlt: 'Ergün Kargün’ün portresi: kısa koyu saçlı ve sakallı, dokulu bir duvarın önünde koyu renk ceketiyle',
    languages: 'Diller',
    interests: 'İş dışında',
  },

  experience: {
    title: 'Deneyim',
    legend: (from: string) => `Her çizgi ${from} yılından bugüne uzanıyor. Kalın bölüm orada çalıştığım dönemi gösteriyor.`,
    present: 'Günümüz',
    current: 'Güncel görev',
    technologies: 'Teknolojiler',
  },

  ai: {
    title: 'Yapay zekâ ile nasıl çalışıyorum',
    resumeTitle: 'Yapay zekâ ve geliştirici verimliliği',
    tools: 'Kullandığım araçlar',
    figureLabel:
      'İçi boş satırlar bir açılı ayraca doğru ilerliyor. Geçenler dolu olarak çıkıyor, birkaçı ayracın önünde durup siliniyor.',
    figureDraft: 'Yapay zekânın taslağı',
    figureVerified: 'Benim onayımdan geçen',
  },

  skills: {
    title: 'Yetkinlikler',
    legend: 'Öne çıkanlar yukarıdaki görevlerden. Diğerleriyle de yol boyunca çalıştım.',
  },

  projects: {
    title: 'Projeler',
    subscribe: 'Üyelik seçenekleri',
    source: 'Kaynak kod',
    technologies: 'Kullanılanlar',
  },

  education: {
    title: 'Eğitim',
  },

  resume: {
    title: 'Özgeçmiş',
    text: 'Aynı özgeçmiş, iki dil ve iki biçim: okumak ve göndermek için PDF, kopyalayıp işlemek için Markdown. Hepsi bu sayfanın arkasındaki veriden üretiliyor.',
    language: 'Özgeçmiş dili',
    view: 'Özgeçmişi Görüntüle',
    downloadPdf: 'PDF İndir',
    downloadMarkdown: 'Markdown İndir',
    downloadAs: { pdf: 'PDF', markdown: 'Markdown' },
    updated: 'Son güncelleme',
    previewAlt: 'Özgeçmişin ilk sayfası',
    backToSite: 'Web sitesine dön',
    summary: 'Özet',
    experience: 'Deneyim',
    skills: 'Yetkinlikler',
    projects: 'Projeler',
    education: 'Eğitim',
    languages: 'Diller',
    interests: 'İlgi alanları',
    website: 'Web sitesi',
    generatedFrom: 'En güncel sürüm her zaman burada:',
  },

  contact: {
    title: 'Tanışalım.',
    text: 'Konuşmaya değer bir fırsat, teknik bir problem ya da bir fikir mi var?',
    action: 'LinkedIn’den Mesaj Gönder',
    hint: 'LinkedIn profilim açılır. Mesaj düğmesi hemen adımın altında.',
  },

  footer: {
    label: 'Alt bilgi',
    backToTop: 'Başa dön',
  },

  notFound: {
    metaTitle: 'Sayfa bulunamadı | Ergün Kargün',
    title: 'Bu sayfa senkron değil.',
    text: 'Bu adreste bir şey yok. Bağlantı eski olabilir ya da bir yazım hatası içeriyor olabilir.',
    action: 'Ana sayfaya git',
  },
};
