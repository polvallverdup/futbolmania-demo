export type Lang = 'es' | 'ca' | 'en';

export interface Translations {
  welcomeTitle: string;
  welcomeSub: string;
  chooseLang: string;
  navHome: string;
  navSearch: string;
  navProfile: string;
  navMore: string;
  navCategories: string;
  searchAria: string;
  bagAria: string;
  bestSellersTitle: string;
  bestSellersSub: string;
  bestSellerBadge: string;
  featuredTitle: string;
  viewAll: string;
  newArrivalsTitle: string;
  shopByTeam: string;
  brandStores: string;
  promoCodesTitle: string;
  promoCodesSub: string;
  copiedToast: string;
  categoriesTitle: string;
  articlesCount: string;
  drawerTitle: string;
  drawerSub: string;
  drawerQuickAll: string;
  drawerBestSellers: string;
  drawerOffers: string;
  memberTitle: string;
  memberSub: string;
  memberActive: string;
  memberCtaVerify: string;
  catalogTitle: string;
  searchPlaceholder: string;
  allCategories: string;
  allBrands: string;
  allSports: string;
  allPositions: string;
  sortRec: string;
  sortAsc: string;
  sortDesc: string;
  sortPct: string;
  productsCount: string;
  productCountSingle: string;
  noResults: string;
  loadMore: string;
  memberPriceLabel: string;
  socioBoxTitle: string;
  socioBoxActive: string;
  socioBoxInactive: string;
  socioBoxCta: string;
  verifiedSkuTag: string;
  catalogRefTag: string;
  promoHint: string;
  refLabel: string;
  refDetailLabel: string;
  colorOptionLabel: string;
  sizeLabel: string;
  selectSizeHint: string;
  sizeGuideLink: string;
  sizeGuideTitle: string;
  sizeGuidePalm: string;
  sizeGuideChest: string;
  sizeGuideWaist: string;
  storeAvailability: string;
  bcnStoreName: string;
  bdnStoreName: string;
  onlineWarehouse: string;
  inStockUnits: string;
  pickupReady2h: string;
  productDetails: string;
  sportLabel: string;
  positionLabel: string;
  surfaceLabel: string;
  surfaceIn: string;
  surfaceTf: string;
  surfaceAg: string;
  surfaceFg: string;
  careLabel: string;
  similarProducts: string;
  addToBag: string;
  chooseSizeToast: string;
  addedToBagToast: string;
  bagTitle: string;
  bagEmpty: string;
  bagEmptySub: string;
  exploreCatalog: string;
  promoInputPlaceholder: string;
  applyCode: string;
  invalidCode: string;
  codeApplied: string;
  deliveryMethod: string;
  deliveryShipping: string;
  deliveryPickupBcn: string;
  deliveryPickupBdn: string;
  paymentMethod: string;
  customerDetails: string;
  fullName: string;
  emailLabel: string;
  phoneLabel: string;
  addressLabel: string;
  subtotal: string;
  discount: string;
  shippingCost: string;
  freeLabel: string;
  totalLabel: string;
  confirmOrder: string;
  processingOrder: string;
  orderSuccessTitle: string;
  orderSuccessSub: string;
  viewOrders: string;
  profileTitle: string;
  authSectionTitle: string;
  authSectionSub: string;
  authTabLogin: string;
  authTabRegister: string;
  authPasswordLabel: string;
  authCarnetLabel: string;
  authCarnetPlaceholder: string;
  authLoginBtn: string;
  authRegisterBtn: string;
  authLogoutBtn: string;
  authLoggedInAs: string;
  authWebSyncTitle: string;
  authWebSyncDesc: string;
  authWebLoginLink: string;
  authWebRegisterLink: string;
  authWebGuestOrdersLink: string;
  authWebCarnetLink: string;
  authSuccessLogin: string;
  authSuccessRegister: string;
  authSuccessLogout: string;
  carnetVerifyTitle: string;
  carnetVerifyDesc: string;
  carnetVerifiedBadge: string;
  carnetUnverifiedBadge: string;
  carnetVerifyBtn: string;
  carnetVerifyNeedLogin: string;
  socioFaqTitle: string;
  socioFaq1Q: string;
  socioFaq1A: string;
  socioFaq2Q: string;
  socioFaq2A: string;
  socioFaq3Q: string;
  socioFaq3A: string;
  socioJoinBtn: string;
  socioJoinSub: string;
  socioExistingToggle: string;
  memberCardKicker: string;
  memberCardTitle: string;
  memberCardDesc: string;
  myOrders: string;
  noOrders: string;
  myFavorites: string;
  noFavorites: string;
  myDetails: string;
  saveDetails: string;
  detailsSaved: string;
  moreTitle: string;
  physicalStores: string;
  mainStoreTag: string;
  outletTag: string;
  addressTitle: string;
  metroTitle: string;
  hoursTitle: string;
  phoneTitle: string;
  directionsCta: string;
  copyPhone: string;
  supportTitle: string;
  supportDesc: string;
  supportCallBtn: string;
  supportEmailBtn: string;
  supportWebBtn: string;
  supportChatLabel: string;
  logistics24h: string;
  logisticsPickup: string;
  logisticsReturns: string;
  dbTitle: string;
  dbSub: string;
  dbOpenBtn: string;
  dbClaimTitle: string;
  dbClaimSub: string;
  dbLoginTitle: string;
  dbPassPlaceholder: string;
  dbClaimBtn: string;
  dbLoginBtn: string;
  dbUsersTab: string;
  dbOrdersTab: string;
  dbCarnetsTab: string;
  dbVerifyBtn: string;
  dbRevokeBtn: string;
  dbIssueCarnetBtn: string;
  paymentMethodsTitle: string;
  themeTitle: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  assistantGreeting: string;
  assistantSubtitle: string;
  assistantPlaceholder: string;
  assistantSend: string;
  assistantViewProduct: string;
  assistantThinking: string;
  assistantQuickPrompts: { label: string; prompt: string }[];
  assistantNudges: string[];
  offlineBanner: string;
}

export const I18N: Record<Lang, Translations> = {
  es: {
    welcomeTitle: 'Bienvenido al fútbol.',
    welcomeSub: 'Selecciona tu idioma para entrar en la tienda.',
    chooseLang: 'Cambiar idioma',
    navHome: 'Inicio',
    navSearch: 'Buscar',
    navProfile: 'Perfil',
    navMore: 'Más',
    navCategories: 'Categorías',
    searchAria: 'Buscar artículos',
    bagAria: 'Abrir bolsa',
    bestSellersTitle: 'Best Sellers',
    bestSellersSub: 'Lo más vendido en Futbolmania: Nike Mercurial, adidas Predator/F50, España 26 y Trionda.',
    bestSellerBadge: 'TOP VENTAS',
    featuredTitle: 'Ofertas destacadas',
    viewAll: 'Ver todo',
    newArrivalsTitle: 'Novedades de temporada',
    shopByTeam: 'Compra por equipo',
    brandStores: 'Tiendas oficiales por marca',
    promoCodesTitle: 'Códigos de descuento',
    promoCodesSub: 'Toca un código para copiarlo y aplicarlo directamente en tu bolsa.',
    copiedToast: 'Código copiado',
    categoriesTitle: 'Categorías',
    articlesCount: 'artículos',
    drawerTitle: 'Categorías',
    drawerSub: 'Explora las secciones igual que en futbolmania.com',
    drawerQuickAll: 'Todo el catálogo',
    drawerBestSellers: 'Best Sellers',
    drawerOffers: 'Ofertas y Outlet',
    memberTitle: 'Carnet Futbolmaniaco',
    memberSub: 'Hazte socio por solo 5 € (pago único, sin cuotas) con tu correo o valida tu carnet para precios P.V.P. Socio.',
    memberActive: 'Carnet verificado activo',
    memberCtaVerify: 'Hacerme Socio · 5 €',
    catalogTitle: 'Buscador',
    searchPlaceholder: 'Buscar botas, balones, camisetas, equipos o referencia...',
    allCategories: 'Todas',
    allBrands: 'Todas las marcas',
    allSports: 'Todos los deportes',
    allPositions: 'Todas las posiciones',
    sortRec: 'Recomendado',
    sortAsc: 'Precio: menor a mayor',
    sortDesc: 'Precio: mayor a menor',
    sortPct: 'Mayor descuento',
    productsCount: 'productos',
    productCountSingle: 'producto',
    noResults: 'No hay artículos con estos filtros. Prueba a limpiar la búsqueda.',
    loadMore: 'Cargar más productos',
    memberPriceLabel: 'P.V.P. Socio Futbolmaniaco',
    socioBoxTitle: 'Carnet Futbolmaniaco',
    socioBoxActive: 'Tarifa socio verificada y aplicada en tu bolsa.',
    socioBoxInactive: 'Alta inmediata por solo 5 € (permanencia gratis, sin cuotas) con solo tu correo, o valida tu carnet.',
    socioBoxCta: 'Hacerme Socio · 5 €',
    verifiedSkuTag: 'REF. OFICIAL',
    catalogRefTag: 'CATÁLOGO FM',
    promoHint: 'Con código',
    refLabel: 'REF.',
    refDetailLabel: 'Código de referencia',
    colorOptionLabel: 'Color / Opción',
    sizeLabel: 'Talla',
    selectSizeHint: 'Selecciona una talla',
    sizeGuideLink: 'Ver guía de tallas y equivalencias',
    sizeGuideTitle: 'Guía oficial de tallas',
    sizeGuidePalm: 'Palma / Mano (cm)',
    sizeGuideChest: 'Pecho',
    sizeGuideWaist: 'Cintura',
    storeAvailability: 'Disponibilidad en tiempo real',
    bcnStoreName: 'Barcelona · Ronda Sant Pau, 25',
    bdnStoreName: 'Badalona Outlet · Bèlgica, 65',
    onlineWarehouse: 'Almacén central · Envío 24/48h',
    inStockUnits: 'uds. disponibles',
    pickupReady2h: 'Recogida gratis en 2h',
    productDetails: 'Detalles y especificaciones',
    sportLabel: 'Deporte',
    positionLabel: 'Posición',
    surfaceLabel: 'Uso / Superficie',
    surfaceIn: 'Pista interior (IN) · Suela non-marking',
    surfaceTf: 'Césped artificial antiguo / moqueta (TF)',
    surfaceAg: 'Césped artificial de última generación (AG)',
    surfaceFg: 'Césped natural firme (FG)',
    careLabel: 'Mantenimiento',
    similarProducts: 'Productos similares',
    addToBag: 'Añadir a la bolsa',
    chooseSizeToast: 'Elige una talla antes de añadir',
    addedToBagToast: 'Añadido a tu bolsa',
    bagTitle: 'Tu bolsa',
    bagEmpty: 'Tu bolsa está vacía',
    bagEmptySub: 'Añade botas, camisetas o accesorios para tramitar tu pedido sin salir de la app.',
    exploreCatalog: 'Ir al buscador',
    promoInputPlaceholder: 'Código promo (ej. EXTRA20)',
    applyCode: 'Aplicar',
    invalidCode: 'Código no válido o pedido mínimo no alcanzado',
    codeApplied: 'Descuento aplicado',
    deliveryMethod: 'Entrega o recogida',
    deliveryShipping: 'Envío a domicilio 24/48h (Gratis > 50 €)',
    deliveryPickupBcn: 'Recogida gratis · Barcelona (Sant Pau 25)',
    deliveryPickupBdn: 'Recogida gratis · Badalona Outlet',
    paymentMethod: 'Método de pago en app',
    customerDetails: 'Tus datos de pedido',
    fullName: 'Nombre y apellidos',
    emailLabel: 'Correo electrónico',
    phoneLabel: 'Teléfono móvil',
    addressLabel: 'Dirección de envío',
    subtotal: 'Subtotal',
    discount: 'Descuento',
    shippingCost: 'Envío',
    freeLabel: 'Gratis',
    totalLabel: 'Total',
    confirmOrder: 'Confirmar y pagar pedido',
    processingOrder: 'Procesando pedido...',
    orderSuccessTitle: 'Pedido confirmado',
    orderSuccessSub: 'Puedes seguir su estado en tu Perfil.',
    viewOrders: 'Ver mis pedidos',
    profileTitle: 'Tu Cuenta Futbolmania',
    authSectionTitle: 'Acceso clientes y Carnet Futbolmaniaco',
    authSectionSub: 'Crea tu cuenta o inicia sesión. Todos los clientes quedan guardados en la base de datos de la tienda.',
    authTabLogin: 'Iniciar sesión',
    authTabRegister: 'Crear cuenta',
    authPasswordLabel: 'Contraseña (mín. 6 caracteres)',
    authCarnetLabel: 'Nº Carnet Futbolmaniaco',
    authCarnetPlaceholder: 'Ej. FM-2026-1001',
    authLoginBtn: 'Entrar en mi cuenta',
    authRegisterBtn: 'Crear cuenta Futbolmania',
    authLogoutBtn: 'Cerrar sesión',
    authLoggedInAs: 'Sesión iniciada como',
    authWebSyncTitle: 'Portal oficial futbolmania.com',
    authWebSyncDesc: 'Acceso directo a tu cuenta web oficial para gestionar contraseña Magento, pedidos o alta de Carnet.',
    authWebLoginLink: 'Cuenta web oficial',
    authWebRegisterLink: 'Registro web',
    authWebGuestOrdersLink: 'Seguir pedido invitado',
    authWebCarnetLink: 'Alta Carnet web',
    authSuccessLogin: 'Sesión iniciada correctamente',
    authSuccessRegister: 'Cuenta creada y registrada',
    authSuccessLogout: 'Sesión cerrada',
    carnetVerifyTitle: 'Hazte Socio Futbolmaniaco',
    carnetVerifyDesc: 'Así te haces socio: alta inmediata por 5 € (pago único) con tu correo o validación de carnet existente.',
    carnetVerifiedBadge: 'CARNET VERIFICADO',
    carnetUnverifiedBadge: 'NO SOCIO TODAVÍA',
    carnetVerifyBtn: 'Validar Carnet',
    carnetVerifyNeedLogin: 'Inicia sesión arriba en tu cuenta si quieres validar un número de Carnet existente.',
    socioFaqTitle: 'Así te haces socio',
    socioFaq1Q: '¿Qué gano haciéndome socio?',
    socioFaq1A: 'Disfrutarás de precios especiales: mira el P.V.P. Socio de cada producto.',
    socioFaq2Q: '¿Qué cuesta ser socio?',
    socioFaq2A: 'Hacerte socio sólo cuesta 5 €. La permanencia es gratuita y no tiene cuotas de mantenimiento.',
    socioFaq3Q: '¿Cómo puedo hacerme socio?',
    socioFaq3A: 'El alta es inmediata y muy sencilla. Solo necesitas un correo electrónico.',
    socioJoinBtn: 'Hacerme Socio ahora · 5 €',
    socioJoinSub: 'Alta inmediata · Pago único 5 € sin cuotas de mantenimiento',
    socioExistingToggle: '¿Ya tienes número de Carnet? Validarlo aquí',
    memberCardKicker: 'CARNET FUTBOLMANIACO · 5 € PAGO ÚNICO',
    memberCardTitle: 'Socio Futbolmania',
    memberCardDesc: 'Precios de socio verificados en ficha y bolsa, aplicables únicamente tras validar tu Carnet real.',
    myOrders: 'Mis pedidos',
    noOrders: 'Aún no has realizado ningún pedido desde la app.',
    myFavorites: 'Mis favoritos',
    noFavorites: 'Pulsa el corazón en cualquier producto para guardarlo aquí.',
    myDetails: 'Datos de envío y contacto',
    saveDetails: 'Guardar perfil',
    detailsSaved: 'Perfil actualizado correctamente',
    moreTitle: 'Tiendas y Atención al Cliente',
    physicalStores: 'Tiendas físicas',
    mainStoreTag: 'Tienda principal · 2.000 m²',
    outletTag: 'Outlet oficial',
    addressTitle: 'Dirección',
    metroTitle: 'Metro',
    hoursTitle: 'Horario',
    phoneTitle: 'Teléfono',
    directionsCta: 'Cómo llegar',
    copyPhone: 'Copiar teléfono',
    supportTitle: 'Atención al Cliente y Logística',
    supportDesc: '¿Necesitas ayuda con un pedido, talla o devolución? Habla directamente con el equipo de Futbolmania.',
    supportCallBtn: 'Llamar · 830 83 00 00',
    supportEmailBtn: 'Enviar correo',
    supportWebBtn: 'Soporte web',
    supportChatLabel: '¿Prefieres ayuda humana?',
    logistics24h: 'Envío urgente 24/48h (gratis en pedidos +50 €)',
    logisticsPickup: 'Recogida en 2 horas en Barcelona y Badalona',
    logisticsReturns: 'Devoluciones y cambios sencillos durante 30 días',
    dbTitle: 'Base de datos de clientes',
    dbSub: 'Panel de administración para consultar clientes registrados, pedidos realizados y aprobar o emitir Carnets.',
    dbOpenBtn: 'Gestionar base de datos',
    dbClaimTitle: 'Crear clave de administrador',
    dbClaimSub: 'Establece una clave personal para consultar la base de datos de usuarios registrados.',
    dbLoginTitle: 'Acceso a la base de datos de clientes',
    dbPassPlaceholder: 'Clave de administrador (mín. 6 caracteres)',
    dbClaimBtn: 'Guardar clave y abrir',
    dbLoginBtn: 'Acceder al registro',
    dbUsersTab: 'Clientes',
    dbOrdersTab: 'Pedidos',
    dbCarnetsTab: 'Carnets',
    dbVerifyBtn: 'Aprobar Carnet',
    dbRevokeBtn: 'Revocar',
    dbIssueCarnetBtn: 'Emitir Carnet nuevo',
    paymentMethodsTitle: 'Métodos de pago admitidos',
    themeTitle: 'Apariencia',
    themeSystem: 'Sistema',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    assistantGreeting: '¡Hola! Soy el especialista de Futbolmania. Te ayudo con productos, tallas, envíos o contacto directo con Atención al Cliente.',
    assistantSubtitle: 'Búsquedas · Tallas · Atención al Cliente',
    assistantPlaceholder: 'Pregúntame lo que necesites...',
    assistantSend: 'Enviar',
    assistantViewProduct: 'Ver ficha',
    assistantThinking: 'Buscando...',
    assistantQuickPrompts: [
      { label: 'Best Sellers', prompt: 'Qué botas y camisetas son top ventas en Futbolmania?' },
      { label: 'Ayuda con mi talla', prompt: 'Cómo elijo bien mi talla de botas y guantes de portero?' },
      { label: 'Envíos y devoluciones', prompt: 'Cuánto tarda el envío y cómo funcionan las devoluciones?' },
      { label: 'Hablar con atención al cliente', prompt: 'Cómo contacto con atención al cliente por un pedido o fallo?' },
    ],
    assistantNudges: [
      '¿Dudas con tu talla de botas? Pregúntame y te aconsejo.',
      '¿Buscas botas AG, multitaco o fútbol sala? Te ayudo al instante.',
      '¿Necesitas hablar con Atención al Cliente o seguir tu envío?',
      'Cualquier problema en tu compra lo resolvemos aquí o por teléfono.',
    ],
    offlineBanner: 'Modo sin conexión — Mostrando catálogo guardado en el dispositivo.',
  },
  ca: {
    welcomeTitle: 'Benvingut al futbol.',
    welcomeSub: 'Selecciona el teu idioma per entrar a la botiga.',
    chooseLang: 'Canviar idioma',
    navHome: 'Inici',
    navSearch: 'Cercar',
    navProfile: 'Perfil',
    navMore: 'Més',
    navCategories: 'Categories',
    searchAria: 'Cercar articles',
    bagAria: 'Obrir bossa',
    bestSellersTitle: 'Best Sellers',
    bestSellersSub: 'El més venut a Futbolmania: Nike Mercurial, adidas Predator/F50, Espanya 26 i Trionda.',
    bestSellerBadge: 'TOP VENDES',
    featuredTitle: 'Ofertes destacades',
    viewAll: 'Veure-ho tot',
    newArrivalsTitle: 'Novetats de temporada',
    shopByTeam: 'Compra per equip',
    brandStores: 'Botigues oficials per marca',
    promoCodesTitle: 'Codis de descompte',
    promoCodesSub: 'Toca un codi per copiar-lo i aplicar-lo directament a la teva bossa.',
    copiedToast: 'Codi copiat',
    categoriesTitle: 'Categories',
    articlesCount: 'articles',
    drawerTitle: 'Categories',
    drawerSub: 'Explora les seccions igual que a futbolmania.com',
    drawerQuickAll: 'Tot el catàleg',
    drawerBestSellers: 'Best Sellers',
    drawerOffers: 'Ofertes i Outlet',
    memberTitle: 'Carnet Futbolmaniaco',
    memberSub: 'Fes-te soci per només 5 € (pagament únic, sense quotes) amb el teu correu o valida el teu carnet per preus P.V.P. Soci.',
    memberActive: 'Carnet verificat actiu',
    memberCtaVerify: 'Fer-me Soci · 5 €',
    catalogTitle: 'Cercador',
    searchPlaceholder: 'Cerca botes, pilotes, samarretes, equips o referència...',
    allCategories: 'Totes',
    allBrands: 'Totes les marques',
    allSports: 'Tots els esports',
    allPositions: 'Totes les posicions',
    sortRec: 'Recomanat',
    sortAsc: 'Preu: menor a major',
    sortDesc: 'Preu: major a menor',
    sortPct: 'Major descompte',
    productsCount: 'productes',
    productCountSingle: 'producte',
    noResults: 'No hi ha articles amb aquests filtres. Prova de netejar la cerca.',
    loadMore: 'Carregar més productes',
    memberPriceLabel: 'P.V.P. Soci Futbolmaniaco',
    socioBoxTitle: 'Carnet Futbolmaniaco',
    socioBoxActive: 'Tarifa de soci verificada i aplicada a la bossa.',
    socioBoxInactive: 'Alta immediata per només 5 € (permanència gratis, sense quotes) només amb el teu correu.',
    socioBoxCta: 'Fer-me Soci · 5 €',
    verifiedSkuTag: 'REF. OFICIAL',
    catalogRefTag: 'CATÀLEG FM',
    promoHint: 'Amb codi',
    refLabel: 'REF.',
    refDetailLabel: 'Codi de referència',
    colorOptionLabel: 'Color / Opció',
    sizeLabel: 'Talla',
    selectSizeHint: 'Selecciona una talla',
    sizeGuideLink: 'Veure guia de talles i equivalències',
    sizeGuideTitle: 'Guia oficial de talles',
    sizeGuidePalm: 'Palma / Mà (cm)',
    sizeGuideChest: 'Pit',
    sizeGuideWaist: 'Cintura',
    storeAvailability: 'Disponibilitat en temps real',
    bcnStoreName: 'Barcelona · Ronda Sant Pau, 25',
    bdnStoreName: 'Badalona Outlet · Bèlgica, 65',
    onlineWarehouse: 'Magatzem central · Enviament 24/48h',
    inStockUnits: 'uts. disponibles',
    pickupReady2h: 'Recollida gratis en 2h',
    productDetails: 'Detalls i especificacions',
    sportLabel: 'Esport',
    positionLabel: 'Posició',
    surfaceLabel: 'Ús / Superfície',
    surfaceIn: 'Pista interior (IN) · Sola non-marking',
    surfaceTf: 'Gespa artificial antiga / moqueta (TF)',
    surfaceAg: 'Gespa artificial d’última generació (AG)',
    surfaceFg: 'Gespa natural ferma (FG)',
    careLabel: 'Manteniment',
    similarProducts: 'Productes similars',
    addToBag: 'Afegir a la bossa',
    chooseSizeToast: 'Tria una talla abans d’afegir',
    addedToBagToast: 'Afegit a la teva bossa',
    bagTitle: 'La teva bossa',
    bagEmpty: 'La teva bossa és buida',
    bagEmptySub: 'Afegeix botes, samarretes o accessoris per tramitar la comanda sense sortir de l’app.',
    exploreCatalog: 'Anar al cercador',
    promoInputPlaceholder: 'Codi promo (ex. EXTRA20)',
    applyCode: 'Aplicar',
    invalidCode: 'Codi no vàlid o comanda mínima no assolida',
    codeApplied: 'Descompte aplicat',
    deliveryMethod: 'Lliurament o recollida',
    deliveryShipping: 'Enviament a domicili 24/48h (Gratis > 50 €)',
    deliveryPickupBcn: 'Recollida gratis · Barcelona (Sant Pau 25)',
    deliveryPickupBdn: 'Recollida gratis · Badalona Outlet',
    paymentMethod: 'Mètode de pagament a l’app',
    customerDetails: 'Les teves dades de comanda',
    fullName: 'Nom i cognoms',
    emailLabel: 'Correu electrònic',
    phoneLabel: 'Telèfon mòbil',
    addressLabel: 'Adreça d’enviament',
    subtotal: 'Subtotal',
    discount: 'Descompte',
    shippingCost: 'Enviament',
    freeLabel: 'Gratis',
    totalLabel: 'Total',
    confirmOrder: 'Confirmar i pagar comanda',
    processingOrder: 'Processant comanda...',
    orderSuccessTitle: 'Comanda confirmada',
    orderSuccessSub: 'Pots seguir el seu estat al teu Perfil.',
    viewOrders: 'Veure les meves comandes',
    profileTitle: 'El teu Compte Futbolmania',
    authSectionTitle: 'Accés clients i Carnet Futbolmaniaco',
    authSectionSub: 'Crea el teu compte o inicia sessió. Tots els clients queden registrats a la base de dades de la botiga.',
    authTabLogin: 'Iniciar sessió',
    authTabRegister: 'Crear compte',
    authPasswordLabel: 'Contrasenya (mín. 6 caràcters)',
    authCarnetLabel: 'Núm. Carnet Futbolmaniaco',
    authCarnetPlaceholder: 'Ex. FM-2026-1001',
    authLoginBtn: 'Entrar al meu compte',
    authRegisterBtn: 'Crear compte Futbolmania',
    authLogoutBtn: 'Tancar sessió',
    authLoggedInAs: 'Sessió iniciada com a',
    authWebSyncTitle: 'Portal oficial futbolmania.com',
    authWebSyncDesc: 'Accés directe al teu compte web oficial per gestionar contrasenya Magento, comandes o alta de Carnet.',
    authWebLoginLink: 'Compte web oficial',
    authWebRegisterLink: 'Registre web',
    authWebGuestOrdersLink: 'Seguir comanda convidat',
    authWebCarnetLink: 'Alta Carnet web',
    authSuccessLogin: 'Sessió iniciada correctament',
    authSuccessRegister: 'Compte creat i registrat',
    authSuccessLogout: 'Sessió tancada',
    carnetVerifyTitle: 'Fes-te Soci Futbolmaniaco',
    carnetVerifyDesc: 'Així et fas soci: alta immediata per 5 € (pagament únic) amb el teu correu o validació d’un carnet existent.',
    carnetVerifiedBadge: 'CARNET VERIFICAT',
    carnetUnverifiedBadge: 'ENCARA NO SOCI',
    carnetVerifyBtn: 'Validar Carnet',
    carnetVerifyNeedLogin: 'Inicia sessió amunt al teu compte si vols validar un número de Carnet existent.',
    socioFaqTitle: 'Així et fas soci',
    socioFaq1Q: 'Què hi guanyo fent-me soci?',
    socioFaq1A: 'Gaudiràs de preus especials: mira el P.V.P. Soci de cada producte.',
    socioFaq2Q: 'Quant costa ser soci?',
    socioFaq2A: 'Fer-te soci només costa 5 €. La permanència és gratuïta i no té quotes de manteniment.',
    socioFaq3Q: 'Com em puc fer soci?',
    socioFaq3A: 'L’alta és immediata i molt senzilla. Només necessites un correu electrònic.',
    socioJoinBtn: 'Fer-me Soci ara · 5 €',
    socioJoinSub: 'Alta immediata · Pagament únic 5 € sense quotes de manteniment',
    socioExistingToggle: 'Ja tens número de Carnet? Valida’l aquí',
    memberCardKicker: 'CARNET FUTBOLMANIACO · 5 € PAGAMENT ÚNIC',
    memberCardTitle: 'Soci Futbolmania',
    memberCardDesc: 'Preus de soci verificats a fitxa i bossa, aplicables únicament després de validar el Carnet real.',
    myOrders: 'Les meves comandes',
    noOrders: 'Encara no has fet cap comanda des de l’app.',
    myFavorites: 'Els meus preferits',
    noFavorites: 'Prem el cor a qualsevol producte per desar-lo aquí.',
    myDetails: 'Dades d’enviament i contacte',
    saveDetails: 'Desar perfil',
    detailsSaved: 'Perfil actualitzat correctament',
    moreTitle: 'Botigues i Atenció al Client',
    physicalStores: 'Botigues físiques',
    mainStoreTag: 'Botiga principal · 2.000 m²',
    outletTag: 'Outlet oficial',
    addressTitle: 'Adreça',
    metroTitle: 'Metro',
    hoursTitle: 'Horari',
    phoneTitle: 'Telèfon',
    directionsCta: 'Com arribar-hi',
    copyPhone: 'Copiar telèfon',
    supportTitle: 'Atenció al Client i Logística',
    supportDesc: 'Necessites ajuda amb una comanda, talla o devolució? Parla directament amb l’equip de Futbolmania.',
    supportCallBtn: 'Trucar · 830 83 00 00',
    supportEmailBtn: 'Enviar correu',
    supportWebBtn: 'Suport web',
    supportChatLabel: 'Prefereixes ajuda humana?',
    logistics24h: 'Enviament urgent 24/48h (gratis en comandes +50 €)',
    logisticsPickup: 'Recollida en 2 hores a Barcelona i Badalona',
    logisticsReturns: 'Devolucions i canvis senzills durant 30 dies',
    dbTitle: 'Base de dades de clients',
    dbSub: 'Tauler d’administració per consultar clients registrats, comandes i aprovar o emetre Carnets.',
    dbOpenBtn: 'Gestionar base de dades',
    dbClaimTitle: 'Crear clau d’administrador',
    dbClaimSub: 'Estableix una clau personal per consultar la base de dades d’usuaris registrats.',
    dbLoginTitle: 'Accés a la base de dades de clients',
    dbPassPlaceholder: 'Clau d’administrador (mín. 6 caràcters)',
    dbClaimBtn: 'Desar clau i obrir',
    dbLoginBtn: 'Accedir al registre',
    dbUsersTab: 'Clients',
    dbOrdersTab: 'Comandes',
    dbCarnetsTab: 'Carnets',
    dbVerifyBtn: 'Aprovar Carnet',
    dbRevokeBtn: 'Revocar',
    dbIssueCarnetBtn: 'Emetre Carnet nou',
    paymentMethodsTitle: 'Mètodes de pagament admesos',
    themeTitle: 'Aparença',
    themeSystem: 'Sistema',
    themeLight: 'Clar',
    themeDark: 'Fosc',
    assistantGreeting: 'Hola! Soc l’especialista de Futbolmania. T’ajudo amb productes, talles, enviaments o contacte directe amb Atenció al Client.',
    assistantSubtitle: 'Cerques · Talles · Atenció al Client',
    assistantPlaceholder: 'Pregunta’m el que necessitis...',
    assistantSend: 'Enviar',
    assistantViewProduct: 'Veure fitxa',
    assistantThinking: 'Cercant...',
    assistantQuickPrompts: [
      { label: 'Best Sellers', prompt: 'Quines botes i samarretes són top vendes a Futbolmania?' },
      { label: 'Ajuda amb la talla', prompt: 'Com trio bé la talla de botes i guants de porter?' },
      { label: 'Enviaments i devolucions', prompt: 'Quant triga l’enviament i com funcionen les devolucions?' },
      { label: 'Parlar amb atenció al client', prompt: 'Com contacto amb atenció al client per una comanda o error?' },
    ],
    assistantNudges: [
      'Dubtes amb la talla de botes? Pregunta’m i t’aconsello.',
      'Busques botes AG, multitac o futbol sala? T’ajudo a l’instant.',
      'Necessites parlar amb Atenció al Client o seguir el teu enviament?',
      'Qualsevol problema amb la compra el resolem aquí o per telèfon.',
    ],
    offlineBanner: 'Mode sense connexió — Mostrant catàleg desat al dispositiu.',
  },
  en: {
    welcomeTitle: 'Welcome to football.',
    welcomeSub: 'Select your language to enter the store.',
    chooseLang: 'Change language',
    navHome: 'Home',
    navSearch: 'Search',
    navProfile: 'Profile',
    navMore: 'More',
    navCategories: 'Categories',
    searchAria: 'Search products',
    bagAria: 'Open bag',
    bestSellersTitle: 'Best Sellers',
    bestSellersSub: 'Most popular at Futbolmania: Nike Mercurial, adidas Predator/F50, Spain 26, and Trionda.',
    bestSellerBadge: 'BEST SELLER',
    featuredTitle: 'Featured deals',
    viewAll: 'View all',
    newArrivalsTitle: 'Season arrivals',
    shopByTeam: 'Shop by team',
    brandStores: 'Official brand stores',
    promoCodesTitle: 'Discount codes',
    promoCodesSub: 'Tap any code to copy and apply it directly inside your bag.',
    copiedToast: 'Code copied',
    categoriesTitle: 'Categories',
    articlesCount: 'items',
    drawerTitle: 'Categories',
    drawerSub: 'Browse all store departments just like futbolmania.com',
    drawerQuickAll: 'All catalog',
    drawerBestSellers: 'Best Sellers',
    drawerOffers: 'Deals & Outlet',
    memberTitle: 'Carnet Futbolmaniaco',
    memberSub: 'Join for just 5 € one-time (no recurring fees) with your email, or verify your pass for Member Pricing.',
    memberActive: 'Verified Carnet active',
    memberCtaVerify: 'Join Member Pass · 5 €',
    catalogTitle: 'Product Search',
    searchPlaceholder: 'Search boots, balls, jerseys, teams or reference...',
    allCategories: 'All',
    allBrands: 'All brands',
    allSports: 'All sports',
    allPositions: 'All positions',
    sortRec: 'Recommended',
    sortAsc: 'Price: low to high',
    sortDesc: 'Price: high to low',
    sortPct: 'Biggest discount',
    productsCount: 'products',
    productCountSingle: 'product',
    noResults: 'No items match those filters. Try clearing your search.',
    loadMore: 'Load more products',
    memberPriceLabel: 'Futbolmaniaco Member Price',
    socioBoxTitle: 'Carnet Futbolmaniaco',
    socioBoxActive: 'Member rate verified and active on your account and checkout.',
    socioBoxInactive: 'Instant signup for just 5 € (lifetime pass, zero recurring fees) with only your email.',
    socioBoxCta: 'Join Pass · 5 €',
    verifiedSkuTag: 'OFFICIAL SKU',
    catalogRefTag: 'FM CATALOG',
    promoHint: 'With code',
    refLabel: 'REF.',
    refDetailLabel: 'Reference code',
    colorOptionLabel: 'Color / Option',
    sizeLabel: 'Size',
    selectSizeHint: 'Choose a size',
    sizeGuideLink: 'View size guide & measurements',
    sizeGuideTitle: 'Official size guide',
    sizeGuidePalm: 'Palm / Hand (cm)',
    sizeGuideChest: 'Chest',
    sizeGuideWaist: 'Waist',
    storeAvailability: 'Live store availability',
    bcnStoreName: 'Barcelona · Ronda Sant Pau, 25',
    bdnStoreName: 'Badalona Outlet · Bèlgica, 65',
    onlineWarehouse: 'Central warehouse · 24/48h delivery',
    inStockUnits: 'units in stock',
    pickupReady2h: 'Free 2h Click & Collect',
    productDetails: 'Product details & specs',
    sportLabel: 'Sport',
    positionLabel: 'Position',
    surfaceLabel: 'Surface / Use',
    surfaceIn: 'Indoor court (IN) · Non-marking outsole',
    surfaceTf: 'Old turf / carpet artificial ground (TF)',
    surfaceAg: 'Modern artificial grass (AG)',
    surfaceFg: 'Firm natural grass (FG)',
    careLabel: 'Care',
    similarProducts: 'Similar products',
    addToBag: 'Add to bag',
    chooseSizeToast: 'Please choose a size first',
    addedToBagToast: 'Added to your bag',
    bagTitle: 'Your bag',
    bagEmpty: 'Your bag is empty',
    bagEmptySub: 'Add boots, jerseys, or gear to complete your order right inside the app.',
    exploreCatalog: 'Go to search',
    promoInputPlaceholder: 'Promo code (e.g. EXTRA20)',
    applyCode: 'Apply',
    invalidCode: 'Invalid code or minimum spend not met',
    codeApplied: 'Discount applied',
    deliveryMethod: 'Delivery or pickup',
    deliveryShipping: 'Home delivery 24/48h (Free > 50 €)',
    deliveryPickupBcn: 'Free pickup · Barcelona (Sant Pau 25)',
    deliveryPickupBdn: 'Free pickup · Badalona Outlet',
    paymentMethod: 'In-app payment method',
    customerDetails: 'Order details',
    fullName: 'Full name',
    emailLabel: 'Email address',
    phoneLabel: 'Mobile phone',
    addressLabel: 'Shipping address',
    subtotal: 'Subtotal',
    discount: 'Discount',
    shippingCost: 'Shipping',
    freeLabel: 'Free',
    totalLabel: 'Total',
    confirmOrder: 'Confirm & pay order',
    processingOrder: 'Processing order...',
    orderSuccessTitle: 'Order confirmed',
    orderSuccessSub: 'You can track its status in your Profile.',
    viewOrders: 'View my orders',
    profileTitle: 'Your Futbolmania Account',
    authSectionTitle: 'Customer Sign-In & Carnet Futbolmaniaco',
    authSectionSub: 'Create an account or sign in. Registered customers are saved in the store customer database.',
    authTabLogin: 'Sign in',
    authTabRegister: 'Create account',
    authPasswordLabel: 'Password (min. 6 chars)',
    authCarnetLabel: 'Carnet Futbolmaniaco ID',
    authCarnetPlaceholder: 'e.g. FM-2026-1001',
    authLoginBtn: 'Sign in to account',
    authRegisterBtn: 'Create Futbolmania account',
    authLogoutBtn: 'Sign out',
    authLoggedInAs: 'Signed in as',
    authWebSyncTitle: 'Official futbolmania.com web portal',
    authWebSyncDesc: 'Direct access to your official web account for Magento password reset, historical orders, or Carnet signup.',
    authWebLoginLink: 'Official web login',
    authWebRegisterLink: 'Web registration',
    authWebGuestOrdersLink: 'Guest order tracker',
    authWebCarnetLink: 'Get Carnet online',
    authSuccessLogin: 'Signed in successfully',
    authSuccessRegister: 'Account created and saved',
    authSuccessLogout: 'Signed out',
    carnetVerifyTitle: 'Join Carnet Futbolmaniaco',
    carnetVerifyDesc: 'How membership works: instant activation for 5 € one-time with your email, or validate an existing store pass.',
    carnetVerifiedBadge: 'VERIFIED PASS',
    carnetUnverifiedBadge: 'NOT A MEMBER YET',
    carnetVerifyBtn: 'Verify Carnet',
    carnetVerifyNeedLogin: 'Sign in above first to validate an existing Carnet Futbolmaniaco number.',
    socioFaqTitle: 'How to become a Member',
    socioFaq1Q: 'What do I get as a member?',
    socioFaq1A: 'You enjoy special member prices: check the Member Price on every product.',
    socioFaq2Q: 'How much does it cost?',
    socioFaq2A: 'Joining only costs 5 €. Lifetime membership with zero maintenance fees.',
    socioFaq3Q: 'How can I join?',
    socioFaq3A: 'Activation is instant and effortless. You only need an email address.',
    socioJoinBtn: 'Become a Member now · 5 €',
    socioJoinSub: 'Instant pass · One-time 5 € fee, zero maintenance fees',
    socioExistingToggle: 'Already have a Carnet number? Validate it here',
    memberCardKicker: 'CARNET FUTBOLMANIACO · 5 € ONE-TIME',
    memberCardTitle: 'Futbolmania Member',
    memberCardDesc: 'Verified member pricing inside item details and checkout, exclusively unlocked with a valid Carnet.',
    myOrders: 'My orders',
    noOrders: 'You have not placed any in-app orders yet.',
    myFavorites: 'My favourites',
    noFavorites: 'Tap the heart on any product to save it here.',
    myDetails: 'Shipping & contact details',
    saveDetails: 'Save profile',
    detailsSaved: 'Profile updated successfully',
    moreTitle: 'Stores & Customer Support',
    physicalStores: 'Physical stores',
    mainStoreTag: 'Flagship store · 2,000 m²',
    outletTag: 'Official outlet',
    addressTitle: 'Address',
    metroTitle: 'Metro',
    hoursTitle: 'Hours',
    phoneTitle: 'Phone',
    directionsCta: 'Directions',
    copyPhone: 'Copy phone',
    supportTitle: 'Customer Support & Logistics',
    supportDesc: 'Need help with an order, sizing, or returns? Reach our Barcelona team directly.',
    supportCallBtn: 'Call · 830 83 00 00',
    supportEmailBtn: 'Send email',
    supportWebBtn: 'Web help center',
    supportChatLabel: 'Need human support?',
    logistics24h: 'Express 24/48h shipping (free over 50 €)',
    logisticsPickup: 'Free 2h store pickup in Barcelona & Badalona',
    logisticsReturns: 'Easy 30-day exchanges & returns',
    dbTitle: 'Customer Database',
    dbSub: 'Store manager console to inspect registered users, placed orders, and verify or issue Carnet passes.',
    dbOpenBtn: 'Open customer database',
    dbClaimTitle: 'Set admin passcode',
    dbClaimSub: 'Create a private passcode to protect customer registration records.',
    dbLoginTitle: 'Protected customer database access',
    dbPassPlaceholder: 'Admin passcode (min. 6 characters)',
    dbClaimBtn: 'Save passcode & unlock',
    dbLoginBtn: 'Unlock database',
    dbUsersTab: 'Customers',
    dbOrdersTab: 'Orders',
    dbCarnetsTab: 'Carnets',
    dbVerifyBtn: 'Verify Pass',
    dbRevokeBtn: 'Revoke',
    dbIssueCarnetBtn: 'Issue new Carnet',
    paymentMethodsTitle: 'Accepted payment methods',
    themeTitle: 'Appearance',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    assistantGreeting: 'Hi! I am the Futbolmania virtual specialist. Ask me about products, sizing, shipping, or connect directly with Customer Support.',
    assistantSubtitle: 'Search · Sizing · Customer Support',
    assistantPlaceholder: 'Ask me anything...',
    assistantSend: 'Send',
    assistantViewProduct: 'View item',
    assistantThinking: 'Searching...',
    assistantQuickPrompts: [
      { label: 'Best Sellers', prompt: 'Which boots and jerseys are best sellers at Futbolmania?' },
      { label: 'Help with sizing', prompt: 'How should I choose my size for boots and goalkeeper gloves?' },
      { label: 'Orders & returns', prompt: 'How fast is delivery and how do returns work?' },
      { label: 'Contact Customer Support', prompt: 'How do I contact human customer support about an order?' },
    ],
    assistantNudges: [
      'Unsure about your boot size? Ask me for exact advice.',
      'Looking for AG, turf, or indoor futsal shoes? I can find them.',
      'Need to contact Customer Support or check shipping?',
      'Any order or sizing issue can be solved right here or by phone.',
    ],
    offlineBanner: 'Offline mode — Showing cached catalog on your device.',
  },
};
