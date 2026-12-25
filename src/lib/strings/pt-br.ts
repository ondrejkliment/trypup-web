// Brazilská portugalština (pt-BR), adresy pod /pt-br/. Texty pro Base.astro (base), JoinPage.astro (join)
// a PartaInvitePage.astro (crew). Popisky obrazovek a tlačítek podle aplikace (src/locales/pt-BR.ts, smecka/pt-BR.ts).

/** Všechny klíče `Strings` z Base.astro kromě `switchHref` (doplňuje ho Base). */
export const base = {
  howItWorks: 'Como funciona', about: 'Sobre', blog: 'Blog',
  privacy: 'Privacidade', terms: 'Termos de Uso', support: 'Suporte', contact: 'Contato',
  switchLabel: 'EN',
  howHref: '/pt-br/#how-it-works', aboutHref: '/pt-br/about/', blogHref: null, homeHref: '/pt-br/',
  privacyHref: '/pt-br/privacy/', termsHref: '/pt-br/terms/', supportHref: '/pt-br/support/', joinHref: '/pt-br/join/',
  ogLocale: 'pt_BR',
  announcePre: '📱 O Trypup já está disponível para ', announcePost: '! Siga ', announceBoth: 'iPhone e Android',
  announceNew: 'Novidade no app: o modo Cachorro em casa, para quem já tem um cachorro.', announceLink: 'O que ele faz',
  cookieText: 'Usamos cookies para medir as visitas ao site (Google Analytics) e melhorar o Trypup. A medição só acontece com o seu consentimento, e você pode mudar sua escolha quando quiser pelo link Cookies no rodapé.',
  cookieAccept: 'Aceitar', cookieReject: 'Recusar', cookieSettings: 'Cookies',
  cookieTextShort: 'Medimos as visitas com cookies do Google Analytics, só com o seu consentimento.',
};

/** `JoinStrings`. path = nav.profile → nav.friends → friends.join, first = onboarding.intro.haveCode. */
export const join = {
  title: 'trypup 🐾 convite',
  description: 'Participe do cuidado compartilhado de um cachorro no Trypup.',
  h1: '🐾 Convite para cuidado compartilhado',
  meta: 'Alguém está convidando você para cuidarem juntos de um cachorro no Trypup.',
  codeLabel: 'Seu código', copy: '📋 Copiar código', copied: '✓ Copiado',
  openApp: 'Abrir no app Trypup',
  noApp: 'Ainda não tem o app? Baixe na [as]App Store[/as] ou no [gp]Google Play[/gp]. Depois, volte aqui ou digite o código [code] direto no app. Primeira vez no Trypup? Logo na primeira tela, toque em “[first]”. Já tem um cachorro no app? [path]. No modo Cachorro em casa, primeiro mude para Cachorro de experiência em Configurações, na seção “Como você usa o Trypup”.',
  fallback: 'Parece que o Trypup ainda não está instalado. Copie o código acima, baixe o app na [as]App Store[/as] ou no [gp]Google Play[/gp] e, logo na primeira tela, toque em “[first]”.',
  noCode: 'Este link não tem um código válido. Peça um novo convite.',
  path: 'Perfil → Cuidado compartilhado → Participar',
  first: 'Tenho um código de cuidado compartilhado',
  inAppIos: 'O app não abriu? Alguns navegadores (como o do Messenger) bloqueiam a abertura de apps. Toque em ⋯ ou ↗ no canto superior da tela, escolha “Abrir no Safari” ou “Abrir no navegador” e, lá, toque em “[open]”. Ou abra o app Trypup e digite o código manualmente.',
  inAppAndroid: 'O app não abriu? Alguns navegadores (como o do Messenger) bloqueiam a abertura de apps. Toque em ⋮ no canto superior da tela, escolha “Abrir no Chrome” ou “Abrir no navegador” e, lá, toque em “[open]”. Ou abra o app Trypup e digite o código manualmente.',
};

/** `Strings` z PartaInvitePage.astro. Popisky v `manual` podle smecka/pt-BR.ts (tab, pack.join, pack.code). */
export const crew = {
  title: 'Convite para uma turma canina – Trypup',
  description: 'Entre em uma turma no Trypup: compartilhe seus passeios com o cachorro e ajude a cumprir a meta semanal da turma.',
  h1: 'Convite para uma turma canina',
  meta: 'Alguém está convidando você para uma turma no Trypup. Na turma, vocês compartilham os passeios com os cachorros, torcem uns pelos outros com patinhas e buscam juntos uma meta semanal.',
  codeLabel: 'Código da turma',
  openApp: 'Abrir no app Trypup',
  noApp: 'Ainda não tem o app? Baixe na [as]App Store[/as] ou no [gp]Google Play[/gp] e faça a configuração inicial. Depois, volte aqui e toque de novo em “[open]”.',
  fallback: 'Parece que o Trypup ainda não está instalado. Baixe o app na [as]App Store[/as] ou no [gp]Google Play[/gp], faça a configuração inicial, volte aqui e toque de novo em “[open]”.',
  manual: 'Ou abra a aba Turma no app, entre na sua conta, toque em “Entrar com um código” e digite o código da turma.',
  desktop: 'A turma fica no app Trypup para celular. Baixe o app na [as]App Store[/as] ou no [gp]Google Play[/gp], faça a configuração inicial e depois abra o convite no celular.',
  goHint: 'O app não abriu? Se você ainda não tem o app, baixe na [as]App Store[/as], faça a configuração inicial e depois toque de novo no link do convite.',
  noCode: 'Este link não tem um código de turma válido. Peça um novo link.',
  age: 'Para entrar na turma, é preciso ter 16 anos ou mais e uma conta no Trypup.',
  inAppIos: 'O app não abriu? Alguns navegadores (como o do Messenger) bloqueiam a abertura de apps. Toque em ⋯ ou ↗ no canto superior da tela, escolha “Abrir no Safari” ou “Abrir no navegador” e, lá, toque em “[open]”.',
  inAppAndroid: 'O app não abriu? Alguns navegadores (como o do Messenger) bloqueiam a abertura de apps. Toque em ⋮ no canto superior da tela, escolha “Abrir no Chrome” ou “Abrir no navegador” e, lá, toque em “[open]”.',
};
