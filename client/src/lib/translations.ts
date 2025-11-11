export interface Translation {
  // Navigation and branding
  appName: string;
  appSubtitle: string;
  
  // Welcome section
  welcomeTitle: string;
  welcomeDescription: string;
  welcomeSubtitle: string;
  startAssessment: string;
  
  // Feature cards
  costEstimation: string;
  costEstimationDesc: string;
  areaAnalysis: string;
  areaAnalysisDesc: string;
  budgetPlanning: string;
  budgetPlanningDesc: string;
  
  // Assessment form
  assessmentTitle: string;
  step: string;
  of: string;
  next: string;
  previous: string;
  submit: string;
  
  // Step 1: Budget
  budgetStepTitle: string;
  monthlyBudget: string;
  monthlyBudgetDesc: string;
  housingIntent: string;
  rent: string;
  buy: string;
  downPayment: string;
  downPaymentDesc: string;
  
  // Step 2: Location
  locationStepTitle: string;
  destination: string;
  destinationDesc: string;
  
  // Step 3: Household
  householdStepTitle: string;
  householdSize: string;
  householdType: string;
  
  // Step 4: Housing
  housingStepTitle: string;
  accommodationType: string;
  housingPriorities: string;
  
  // Step 5: Transportation
  transportStepTitle: string;
  transportMethod: string;
  transportBudget: string;
  
  // Step 6: Lifestyle
  lifestyleStepTitle: string;
  proximities: string;
  lifestyle: string;
  additionalNotes: string;
  
  // Results section
  resultsTitle: string;
  resultsDescription: string;
  resultsSubtitle: string;
  exportReport: string;
  backToAssessment: string;
  viewDetails: string;
  
  // Email dialog
  emailReportTitle: string;
  emailReportDescription: string;
  emailAddress: string;
  sendFreeReport: string;
  emailRequired: string;
  emailRequiredDesc: string;
  reportSent: string;
  reportSentDesc: string;
  emailFailed: string;
  emailFailedDesc: string;
  
  // Payment dialog
  premiumReportTitle: string;
  premiumReportDescription: string;
  paymentSuccessful: string;
  paymentSuccessfulDesc: string;
  
  // Filtering
  filterBy: string;
  budgetFilter: string;
  transitFilter: string;
  sortBy: string;
  bestMatch: string;
  lowestCost: string;
  bestTransit: string;
  
  // Budget categories
  allBudgets: string;
  withinBudget: string;
  stretchBudget: string;
  overBudget: string;
  
  // Transit categories
  allTransit: string;
  excellentTransit: string;
  goodTransit: string;
  basicTransit: string;
  
  // Neighborhood details
  estimatedCost: string;
  housing: string;
  transport: string;
  groceries: string;
  utilities: string;
  transitScore: string;
  safetyRating: string;
  excellent: string;
  veryGood: string;
  good: string;
  limited: string;
  
  // Budget indicators
  wellWithinBudget: string;
  
  // Comparison
  compareNeighborhoods: string;
  selectedForComparison: string;
  
  // Common options
  ontario: string;
  britishColumbia: string;
  alberta: string;
  novaScotia: string;
  
  single: string;
  couple: string;
  family: string;
  
  apartment: string;
  condo: string;
  house: string;
  
  publicTransit: string;
  car: string;
  walking: string;
  cycling: string;
  
  urban: string;
  suburban: string;
  rural: string;
}

export const translations: Record<string, Translation> = {
  en: {
    appName: "BoS App",
    appSubtitle: "Budget Optimization Solution",
    
    welcomeTitle: "Can I Actually Afford to Live There?",
    welcomeDescription: "Stop relying on outdated stats and word of mouth. Get personalized, real-time affordability insights tailored to your unique lifestyle and budget.",
    welcomeSubtitle: "Your AI-powered decision-making companion for confident, sustainable, and affordable living.",
    startAssessment: "Get My Affordability Analysis",
    
    costEstimation: "Personalized Cost Breakdown",
    costEstimationDesc: "Get clear, customized estimates for housing and feeding costs tailored to your unique lifestyle",
    areaAnalysis: "Smart Community Matching",
    areaAnalysisDesc: "Find communities that fit your life, not just your dreams, with AI-powered recommendations",
    budgetPlanning: "Real-Time Affordability Insights",
    budgetPlanningDesc: "Access cost-saving alternatives and nearby services when budgets are tight",
    
    assessmentTitle: "Budget Assessment",
    step: "Step",
    of: "of",
    next: "Next",
    previous: "Previous",
    submit: "Submit Assessment",
    
    budgetStepTitle: "Budget & Housing Intent",
    monthlyBudget: "Monthly Budget",
    monthlyBudgetDesc: "How much can you afford to spend per month on all living expenses?",
    housingIntent: "Housing Intent",
    rent: "Rent",
    buy: "Buy",
    downPayment: "Down Payment Available",
    downPaymentDesc: "How much do you have available for a down payment?",
    
    locationStepTitle: "Region",
    destination: "Which region interests you?",
    destinationDesc: "Select your preferred region",
    
    householdStepTitle: "Household Information",
    householdSize: "Household Size",
    householdType: "Household Type",
    
    housingStepTitle: "Housing Preferences",
    accommodationType: "Accommodation Type",
    housingPriorities: "Housing Priorities",
    
    transportStepTitle: "Transportation",
    transportMethod: "Primary Transportation Method",
    transportBudget: "Monthly Transportation Budget",
    
    lifestyleStepTitle: "Lifestyle & Proximity",
    proximities: "Important Proximities",
    lifestyle: "Lifestyle Preferences",
    additionalNotes: "Additional Notes",
    
    resultsTitle: "Your Smart Affordability Analysis",
    resultsDescription: "communities",
    resultsSubtitle: "Personalized recommendations to help you live confidently, sustainably, and affordably",
    exportReport: "Export Report",
    backToAssessment: "Back to Assessment",
    viewDetails: "View Details & Listings",
    
    filterBy: "Filter by:",
    budgetFilter: "Budget Fit",
    transitFilter: "Transit Access",
    sortBy: "Sort by:",
    bestMatch: "Best Match",
    lowestCost: "Lowest Cost",
    bestTransit: "Best Transit",
    
    allBudgets: "All Budgets",
    withinBudget: "Within Budget",
    stretchBudget: "Stretch Budget",
    overBudget: "Over Budget",
    
    allTransit: "All Transit",
    excellentTransit: "Excellent (4-5)",
    goodTransit: "Good (3+)",
    basicTransit: "Basic (<3)",
    
    estimatedCost: "Estimated Monthly Cost:",
    housing: "Housing:",
    transport: "Transport:",
    groceries: "Groceries:",
    utilities: "Utilities:",
    transitScore: "Transit Score:",
    safetyRating: "Safety Rating:",
    excellent: "Excellent",
    veryGood: "Very Good",
    good: "Good",
    limited: "Limited",
    
    wellWithinBudget: "Well within budget",
    
    compareNeighborhoods: "Compare Neighborhoods",
    selectedForComparison: "Selected for comparison",
    
    ontario: "Ontario",
    britishColumbia: "British Columbia",
    alberta: "Alberta",
    novaScotia: "Nova Scotia",
    
    single: "Single",
    couple: "Couple",
    family: "Family",
    
    apartment: "Apartment",
    condo: "Condo",
    house: "House",
    
    publicTransit: "Public Transit",
    car: "Car",
    walking: "Walking",
    cycling: "Cycling",
    
    urban: "Urban",
    suburban: "Suburban",
    rural: "Rural",
  },
  
  fr: {
    appName: "BoS App",
    appSubtitle: "Solution d'Optimisation Budgétaire",
    
    welcomeTitle: "Puis-je vraiment me permettre de vivre là-bas?",
    welcomeDescription: "Arrêtez de vous fier à des statistiques obsolètes et au bouche-à-oreille. Obtenez des informations d'accessibilité personnalisées et en temps réel adaptées à votre style de vie et budget uniques.",
    welcomeSubtitle: "Votre compagnon de prise de décision alimenté par l'IA pour une vie confiante, durable et abordable.",
    startAssessment: "Obtenir Mon Analyse d'Accessibilité",
    
    costEstimation: "Répartition Personnalisée des Coûts",
    costEstimationDesc: "Obtenez des estimations claires et personnalisées pour les coûts de logement et d'alimentation adaptées à votre style de vie unique",
    areaAnalysis: "Correspondance Intelligente de Communauté",
    areaAnalysisDesc: "Trouvez des communautés qui correspondent à votre vie, pas seulement à vos rêves, avec des recommandations IA",
    budgetPlanning: "Informations d'Accessibilité en Temps Réel",
    budgetPlanningDesc: "Accédez à des alternatives économiques et services à proximité quand les budgets sont serrés",
    
    assessmentTitle: "Évaluation Budgétaire",
    step: "Étape",
    of: "de",
    next: "Suivant",
    previous: "Précédent",
    submit: "Soumettre l'Évaluation",
    
    budgetStepTitle: "Budget et Intention de Logement",
    monthlyBudget: "Budget Mensuel",
    monthlyBudgetDesc: "Combien pouvez-vous vous permettre de dépenser par mois pour toutes les dépenses de vie?",
    housingIntent: "Intention de Logement",
    rent: "Louer",
    buy: "Acheter",
    downPayment: "Mise de Fonds Disponible",
    downPaymentDesc: "Combien avez-vous disponible pour une mise de fonds?",
    
    locationStepTitle: "Destination",
    destination: "Où voulez-vous vivre?",
    destinationDesc: "Sélectionnez votre province ou territoire préféré",
    
    householdStepTitle: "Informations du Ménage",
    householdSize: "Taille du Ménage",
    householdType: "Type de Ménage",
    
    housingStepTitle: "Préférences de Logement",
    accommodationType: "Type d'Hébergement",
    housingPriorities: "Priorités de Logement",
    
    transportStepTitle: "Transport",
    transportMethod: "Méthode de Transport Principale",
    transportBudget: "Budget Transport Mensuel",
    
    lifestyleStepTitle: "Style de Vie et Proximité",
    proximities: "Proximités Importantes",
    lifestyle: "Préférences de Style de Vie",
    additionalNotes: "Notes Supplémentaires",
    
    resultsTitle: "Votre Analyse d'Accessibilité Intelligente",
    resultsDescription: "communautés",
    resultsSubtitle: "Recommandations personnalisées pour vous aider à vivre avec confiance, de manière durable et abordable",
    exportReport: "Exporter le Rapport",
    backToAssessment: "Retour à l'Évaluation",
    viewDetails: "Voir Détails et Annonces",
    
    filterBy: "Filtrer par:",
    budgetFilter: "Compatibilité Budget",
    transitFilter: "Accès Transport",
    sortBy: "Trier par:",
    bestMatch: "Meilleure Correspondance",
    lowestCost: "Coût le Plus Bas",
    bestTransit: "Meilleur Transport",
    
    allBudgets: "Tous Budgets",
    withinBudget: "Dans le Budget",
    stretchBudget: "Budget Étiré",
    overBudget: "Hors Budget",
    
    allTransit: "Tout Transport",
    excellentTransit: "Excellent (4-5)",
    goodTransit: "Bon (3+)",
    basicTransit: "Basique (<3)",
    
    estimatedCost: "Coût Mensuel Estimé:",
    housing: "Logement:",
    transport: "Transport:",
    groceries: "Épicerie:",
    utilities: "Services:",
    transitScore: "Score Transport:",
    safetyRating: "Évaluation Sécurité:",
    excellent: "Excellent",
    veryGood: "Très Bon",
    good: "Bon",
    limited: "Limité",
    
    wellWithinBudget: "Bien dans le budget",
    
    compareNeighborhoods: "Comparer Quartiers",
    selectedForComparison: "Sélectionné pour comparaison",
    
    ontario: "Ontario",
    britishColumbia: "Colombie-Britannique",
    alberta: "Alberta",
    novaScotia: "Nouvelle-Écosse",
    
    single: "Célibataire",
    couple: "Couple",
    family: "Famille",
    
    apartment: "Appartement",
    condo: "Condo",
    house: "Maison",
    
    publicTransit: "Transport Public",
    car: "Voiture",
    walking: "Marche",
    cycling: "Vélo",
    
    urban: "Urbain",
    suburban: "Banlieue",
    rural: "Rural",
  },
  
  es: {
    appName: "BoS App",
    appSubtitle: "Solución de Optimización Presupuestaria",
    
    welcomeTitle: "¿Realmente puedo permitirme vivir allí?",
    welcomeDescription: "Deja de depender de estadísticas obsoletas y rumores. Obtén información de asequibilidad personalizada y en tiempo real adaptada a tu estilo de vida y presupuesto únicos.",
    welcomeSubtitle: "Tu compañero de toma de decisiones impulsado por IA para una vida confiante, sostenible y asequible.",
    startAssessment: "Obtener Mi Análisis de Asequibilidad",
    
    costEstimation: "Desglose Personalizado de Costos",
    costEstimationDesc: "Obtén estimaciones claras y personalizadas para costos de vivienda y alimentación adaptadas a tu estilo de vida único",
    areaAnalysis: "Coincidencia Inteligente de Comunidad",
    areaAnalysisDesc: "Encuentra comunidades que se ajusten a tu vida, no solo a tus sueños, con recomendaciones impulsadas por IA",
    budgetPlanning: "Información de Asequibilidad en Tiempo Real",
    budgetPlanningDesc: "Accede a alternativas de ahorro y servicios cercanos cuando los presupuestos son ajustados",
    
    assessmentTitle: "Evaluación Presupuestaria",
    step: "Paso",
    of: "de",
    next: "Siguiente",
    previous: "Anterior",
    submit: "Enviar Evaluación",
    
    budgetStepTitle: "Presupuesto e Intención de Vivienda",
    monthlyBudget: "Presupuesto Mensual",
    monthlyBudgetDesc: "¿Cuánto puedes permitirte gastar por mes en todos los gastos de vida?",
    housingIntent: "Intención de Vivienda",
    rent: "Alquilar",
    buy: "Comprar",
    downPayment: "Pago Inicial Disponible",
    downPaymentDesc: "¿Cuánto tienes disponible para un pago inicial?",
    
    locationStepTitle: "Destino",
    destination: "¿Dónde quieres vivir?",
    destinationDesc: "Selecciona tu provincia o territorio preferido",
    
    householdStepTitle: "Información del Hogar",
    householdSize: "Tamaño del Hogar",
    householdType: "Tipo de Hogar",
    
    housingStepTitle: "Preferencias de Vivienda",
    accommodationType: "Tipo de Alojamiento",
    housingPriorities: "Prioridades de Vivienda",
    
    transportStepTitle: "Transporte",
    transportMethod: "Método de Transporte Principal",
    transportBudget: "Presupuesto de Transporte Mensual",
    
    lifestyleStepTitle: "Estilo de Vida y Proximidad",
    proximities: "Proximidades Importantes",
    lifestyle: "Preferencias de Estilo de Vida",
    additionalNotes: "Notas Adicionales",
    
    resultsTitle: "Tu Análisis Inteligente de Asequibilidad",
    resultsDescription: "comunidades",
    resultsSubtitle: "Recomendaciones personalizadas para ayudarte a vivir con confianza, de manera sostenible y asequible",
    exportReport: "Exportar Reporte",
    backToAssessment: "Volver a Evaluación",
    viewDetails: "Ver Detalles y Listados",
    
    filterBy: "Filtrar por:",
    budgetFilter: "Ajuste Presupuestario",
    transitFilter: "Acceso Transporte",
    sortBy: "Ordenar por:",
    bestMatch: "Mejor Coincidencia",
    lowestCost: "Costo Más Bajo",
    bestTransit: "Mejor Transporte",
    
    allBudgets: "Todos Presupuestos",
    withinBudget: "Dentro del Presupuesto",
    stretchBudget: "Presupuesto Ajustado",
    overBudget: "Sobre Presupuesto",
    
    allTransit: "Todo Transporte",
    excellentTransit: "Excelente (4-5)",
    goodTransit: "Bueno (3+)",
    basicTransit: "Básico (<3)",
    
    estimatedCost: "Costo Mensual Estimado:",
    housing: "Vivienda:",
    transport: "Transporte:",
    groceries: "Comestibles:",
    utilities: "Servicios:",
    transitScore: "Puntuación Transporte:",
    safetyRating: "Calificación Seguridad:",
    excellent: "Excelente",
    veryGood: "Muy Bueno",
    good: "Bueno",
    limited: "Limitado",
    
    wellWithinBudget: "Bien dentro del presupuesto",
    
    compareNeighborhoods: "Comparar Vecindarios",
    selectedForComparison: "Seleccionado para comparación",
    
    ontario: "Ontario",
    britishColumbia: "Columbia Británica",
    alberta: "Alberta",
    novaScotia: "Nueva Escocia",
    
    single: "Soltero",
    couple: "Pareja",
    family: "Familia",
    
    apartment: "Apartamento",
    condo: "Condominio",
    house: "Casa",
    
    publicTransit: "Transporte Público",
    car: "Coche",
    walking: "Caminar",
    cycling: "Ciclismo",
    
    urban: "Urbano",
    suburban: "Suburbano",
    rural: "Rural",
  },
};

export const supportedLanguages = [
  { code: 'en', name: 'English', flag: '🇨🇦' },
  { code: 'fr', name: 'Français', flag: '🇨🇦' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
];