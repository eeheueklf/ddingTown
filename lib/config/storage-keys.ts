export const STORAGE_KEYS = {
  // 홈 - Quick Access
  RECENT_TOOLS: "ddingTown_recent_tools",
  FAVORITE_TOOLS: "ddingTown_favorite_tools",
  HIDDEN_TOOLS: "ddingTown_hidden_tools",

  // 해양 - 전문가 설정
  FISHER_EXPERT_CONFIG: "fisher-expert-config",
  FISHER_SIMULATED: "fisher-simulator-simulated",
  // 해양 - 스태미나
  FISHER_STAMINA_INPUT: "fisher-stamina-input",
  STAMINA_POTION_PRICES: "stamina-potion-prices",

  // 해양 - 연금 계산기
  SEAFOOD_INVENTORY: "seafood_inventory",
  SEAFOOD_PRICES: "seafood_prices",
  SEAFOOD_EXTRACT_MODE: "seafood_extract_mode",
  SEAFOOD_INTERMEDIATE_INVENTORY: "seafood_intermediate_inventory",
  SEAFOOD_INVENTORY_SAVED: "seafood_inventory_saved",
  SEAFOOD_T1_INVENTORY_SAVED: "seafood_t1_inventory_saved",
  SEAFOOD_T2_INVENTORY_SAVED: "seafood_t2_inventory_saved",
  SEAFOOD_LEFTOVER_SAVED: "seafood_leftover_saved",
  SEAFOOD_LEFTOVER_SEAFOOD_SAVED: "seafood_leftover_seafood_saved",
  SEAFOOD_DAILY_INPUT: "seafood_daily_input",
  SEAFOOD_CALCULATOR_TOUR_SEEN: "seafood_calculator_tour_seen",
  FISHER_USE_STACK: "fisher-use-stack",
  FISHER_USE_SLOT: "fisher-use-slot",
  SEAFOOD_SUB_PRICES_SAVED: "seafood_sub_prices_saved",
  SEAFOOD_SELECTED_SUBS: "seafood_selected_subs",
  FISHER_SEAFOOD_BUY_PRICES: "fisher-seafood-buy-prices",
  FISHER_OUTLINE_SHOWNAME: "fisher-outline-showname",
  FISHER_SUMMARY_FULLNAME: "fisher-summary-fullname",
  FISHER_SUMMARY_SHOW_TONIC: "fisher-summary-show-tonic",
  FISHER_RECEIPT_EXPANDED: "fisher-receipt-expanded",
  SEAFOOD_SECTION_VISIBILITY: "seafood_section_visibility",
  SEAFOOD_V2_MIGRATION_DISMISSED: "seafood_v2_migration_dismissed",

  // 해양 - 연금 계산기 LITE
  FISHER_EXTRACT_MODE: "fisher-extract-mode",
  FISHER_INTERMEDIATE_INVENTORY: "fisher-intermediate-inventory",
  FISHER_INTERMEDIATE_INVENTORY_SAVED: "fisher-intermediate-inventory-saved",

  // 해양 - 탐사 계산기
  FISHER_EXPLORATION_DELIVERY_PRICES: "fisher-exploration-delivery-prices",
  FISHER_EXPLORATION_REWARD_PRICES: "fisher-exploration-reward-prices",
  FISHER_EXPLORATION_FLEET: "fisher-exploration-fleet",
  // 레거시 (단일 등급 상태) — 1회 마이그레이션 소스로 보존
  FISHER_EXPLORATION_ACTIVE_TIER: "fisher-exploration-active-tier",
  FISHER_EXPLORATION_DELIVERY_SELECTION: "fisher-exploration-delivery-selection",
  FISHER_EXPLORATION_DELIVERY_QUANTITIES: "fisher-exploration-delivery-quantities",
  FISHER_EXPLORATION_REWARD_SELECTION: "fisher-exploration-reward-selection",
  FISHER_EXPLORATION_REWARD_QUANTITIES: "fisher-exploration-reward-quantities",

  // 해양 - 배 낚시 계산기
  FISHER_BOAT_FISHING_INPUT: "fisher-boat-fishing-input",

  // 해양 - 각인 설정 (여러 해양 계산기에서 공유)
  FISHER_INSCRIPTION_CONFIG: "ddingTown_fisher_inscription",

  // 해양 - 공예 계산기
  FISHER_CRAFT_SELECTED: "fisher-craft-selected",
  FISHER_CRAFT_INVENTORY: "fisher-craft-inventory",
  FISHER_CRAFT_PRICES: "fisher-craft-prices",
  FISHER_CRAFT_PRICE_MODE: "fisher-craft-price-mode",

  // 해양 - 최적 채집 계산기
  FISHER_HARVEST_INVENTORY: "fisher-harvest-inventory",
  FISHER_HARVEST_INTERMEDIATE_INVENTORY: "fisher-harvest-intermediate-inventory",
  FISHER_HARVEST_MODE: "fisher-harvest-mode",
  FISHER_HARVEST_EXCLUDE_EXPLORATION: "fisher-harvest-exclude-exploration",
  FISHER_HARVEST_DAYS: "fisher-harvest-days",

  // 해양 - 수익 계산기
  FISHER_REVENUE_SHELLFISH: "fisher-revenue-shellfish",
  FISHER_REVENUE_PEARL_COUNTS: "fisher-revenue-pearl-counts",
  FISHER_REVENUE_SEAFOOD_MODE: "fisher-revenue-seafood-mode",
  FISHER_REVENUE_STAMINA_USED: "fisher-revenue-stamina-used",
  FISHER_REVENUE_STAMINA_COST: "fisher-revenue-stamina-cost",
  FISHER_REVENUE_BABY_FISH_COUNTS: "fisher-revenue-baby-fish-counts",
  FISHER_REVENUE_ACTIVE_TAB: "fisher-revenue-active-tab",
  FISHER_REVENUE_RECEIPT_THEME: "fisher-revenue-receipt-theme",
  FISHER_REVENUE_HIDE_EXPERT: "fisher-revenue-hide-expert",
  FISHER_REVENUE_ALCHEMY_PRODUCTS: "fisher-revenue-alchemy-products",

  // 해양 - 스태미나 추천 전문가
  FISHER_EXCLUDE_STONE_VALUE: "fisher-exclude-stone-value",
  FISHER_EXCLUDE_SP_VALUE: "fisher-exclude-sp-value",
  FISHER_SEAFOOD_SALE_PRICES: "fisher-seafood-sale-prices",

  // 재배 - 일일 수익 계산
  FARMER_GUIDE_CONFIG: "farmer-guide-config",
  FARMER_GUIDE_GOLDEN_FOOD: "farmer-guide-golden-food",
  FARMER_GUIDE_BARISTA_COFFEES: "farmer-guide-barista-coffees",
  FARMER_GUIDE_REVENUE_MODE: "farmer-guide-revenue-mode",

  // 재배 - 수익 계산기
  FARMER_FOOD_PRICES: "farmer-food-prices",
  FARMER_REVENUE_SELECTED_FOODS: "farmer-revenue-selected-foods",
  FARMER_REVENUE_FOOD_COUNTS: "farmer-revenue-food-counts",
  FARMER_REVENUE_FOOD_BOX_COUNTS: "farmer-revenue-food-box-counts",
  FARMER_REVENUE_FOOD_SET_COUNTS: "farmer-revenue-food-set-counts",
  FARMER_REVENUE_GRADE_PRICES: "farmer-revenue-grade-prices",
  FARMER_REVENUE_CROP_BUNDLE_COUNTS: "farmer-revenue-crop-bundle-counts",
  FARMER_REVENUE_CROP_BUNDLE_BOX_COUNTS: "farmer-revenue-crop-bundle-box-counts",
  FARMER_REVENUE_CROP_BUNDLE_SET_COUNTS: "farmer-revenue-crop-bundle-set-counts",
  FARMER_REVENUE_CROP_BUNDLE_PRICES: "farmer-revenue-crop-bundle-prices",
  FARMER_REVENUE_INGREDIENT_PRICES: "farmer-revenue-ingredient-prices",
  FARMER_REVENUE_INGREDIENT_COUNTS: "farmer-revenue-ingredient-counts",
  FARMER_REVENUE_INGREDIENT_BOX_COUNTS: "farmer-revenue-ingredient-box-counts",
  FARMER_REVENUE_INGREDIENT_SET_COUNTS: "farmer-revenue-ingredient-set-counts",
  FARMER_REVENUE_SEED_PRICES: "farmer-revenue-seed-prices",
  FARMER_REVENUE_SEED_COUNTS: "farmer-revenue-seed-counts",
  FARMER_REVENUE_SEED_BOX_COUNTS: "farmer-revenue-seed-box-counts",
  FARMER_REVENUE_SEED_SET_COUNTS: "farmer-revenue-seed-set-counts",
  FARMER_REVENUE_SHOW_NORMAL: "farmer-revenue-show-normal",
  FARMER_REVENUE_SHOW_GOLDEN: "farmer-revenue-show-golden",
  FARMER_REVENUE_ACTIVE_TAB: "farmer-revenue-active-tab",
  FARMER_REVENUE_RECEIPT_STYLE: "farmer-revenue-receipt-style",
  FARMER_REVENUE_SOLO_THEME: "farmer-revenue-solo-theme",

  // 재배 - 씨앗 배분 계산기
  FARMER_COOK_PLOT_PLOTS: "farmer-cook-plot-plots",
  FARMER_COOK_PLOT_RECIPE: "farmer-cook-plot-recipe",

  // 재배 - 바리스타 영수증
  FARMER_BARISTA_UNLOCKED_NPCS: "farmer-barista-unlocked-npcs",
  FARMER_BARISTA_ORDERS: "farmer-barista-orders",
  FARMER_BARISTA_HIDE_TIPS: "farmer-barista-hide-tips",
  FARMER_BARISTA_INSTANT_QTY: "farmer-barista-instant-qty",

  // 재배 - 플로리스트 영수증
  FARMER_FLORIST_FLOWER_COUNTS: "farmer-florist-flower-counts",

  // 재배 - 전문가 설정
  FARMER_EXPERT_CONFIG: "farmer-expert-config",

  // 채광 - 전문가 설정
  MINER_EXPERT_CONFIG: "miner-expert-config",

  // 사냥 - 전문가 설정
  HUNTER_EXPERT_CONFIG: "hunter-expert-config",

  // 사냥 - 일일 수익 계산
  HUNTER_REVENUE_CONFIG: "hunter-revenue-config",

  // 사냥 - 수익 계산기 (영수증)
  HUNTER_REVENUE_LEATHER_COUNTS: "hunter-revenue-leather-counts",
  HUNTER_REVENUE_LEATHER_PRICES: "hunter-revenue-leather-prices",
  HUNTER_REVENUE_STAMINA_USED: "hunter-revenue-stamina-used",
  HUNTER_REVENUE_STAMINA_COST: "hunter-revenue-stamina-cost",
  HUNTER_REVENUE_HIDE_EXPERT: "hunter-revenue-hide-expert",
  HUNTER_INSCRIPTION_PRICE_VIEW: "hunter-inscription-price-view",
  HUNTER_INSCRIPTION_PRICE_TOUR_SEEN: "hunter-inscription-price-tour-seen",
  INSCRIPTION_PRICE_OVERRIDES: "ddingTown_inscription_price_overrides",

  // 채광 - 수익 계산
  MINING_SIMULATOR_CONFIG: "mining-simulator-config",
  MINING_SIMULATED: "mining-simulator-simulated",
  MINING_EXCLUDE_STONE_VALUE: "mining-exclude-stone-value",
  MINING_EXCLUDE_SP_VALUE: "mining-exclude-sp-value",
  MINING_GEM_MODE: "mining-gem-mode",
  MINING_ENABLE_FLUORESCENT: "mining-enable-fluorescent",
  MINING_ENABLE_NAV: "mining-enable-nav",
  MINER_SHOW_LIFESTONE_PROFIT: "miner-show-lifestone-profit",

  // 채광 - 오늘의 수익
  MINER_REVENUE_TARGET_ORE: "miner-revenue-target-ore",
  MINER_REVENUE_ORE_COUNT: "miner-revenue-ore-count",
  MINER_REVENUE_GEODE_COUNT: "miner-revenue-geode-count",
  MINER_REVENUE_NAV_POINTS: "miner-revenue-nav-points",
  MINER_REVENUE_SKILL_PULSE_COUNT: "miner-revenue-skill-pulse-count",
  MINER_REVENUE_STAMINA_USED: "miner-revenue-stamina-used",
  MINER_REVENUE_STAMINA_COST: "miner-revenue-stamina-cost",
  MINER_REVENUE_PRICES: "miner-revenue-prices",
  MINER_REVENUE_GEMCRAFT_COUNTS: "miner-revenue-gemcraft-counts",
  MINER_REVENUE_GEMCRAFT_PRICES: "miner-revenue-gemcraft-prices",
  MINER_REVENUE_SELECTED_GEMS: "miner-revenue-selected-gems",
  MINER_REVENUE_INGOTPROC_COUNTS: "miner-revenue-ingotproc-counts",
  MINER_REVENUE_INGOTPROC_PRICES: "miner-revenue-ingotproc-prices",
  MINER_REVENUE_ACTIVE_TAB: "miner-revenue-active-tab",
  MINER_REVENUE_EXTRA_INGOT_COUNT: "miner-revenue-extra-ingot-count",
  MINER_REVENUE_HIDE_EXPERT: "miner-revenue-hide-expert",

  // 게임 공통 시세
  SHARED_SKILL_POINT_PRICE: "shared-skill-point-price",
  SHARED_ABILITY_STONE_PRICE: "shared-ability-stone-price",
  SHARED_LIFESTONE_LOW: "shared-lifestone-low",
  SHARED_LIFESTONE_MID: "shared-lifestone-mid",
  SHARED_LIFESTONE_HIGH: "shared-lifestone-high",

  // 채광 - 세공 수익 계산기
  MINER_GEM_SELECTED: "miner-gem-selected",
  MINER_GEM_COUNT: "miner-gem-count",
  MINER_GEM_GENERATOR: "miner-gem-generator",
  MINER_GEM_PICKAXE_LEVEL: "miner-gem-pickaxe-level",

  // 채광 - 세공품 계산기
  MINER_GEM_PRODUCT_GEM_COUNTS: "miner-gem-product-gem-counts",
  MINER_GEM_PRODUCT_INGOTS: "miner-gem-product-ingots",
  MINER_GEM_PRODUCT_PRICES: "miner-gem-product-prices",
  MINER_GEM_PRODUCT_ATTRS: "miner-gem-product-attrs",
  MINER_GEM_PRODUCT_INCLUDE_ORE_COST: "miner-gem-product-include-ore-cost",

  // 채광 - 라이프스톤 계산기
  MINER_LIFESTONE_PRICES: "miner-lifestone-prices",
  MINER_LIFESTONE_SELF_SUPPLIED: "miner-lifestone-self-supplied",

  // 채광 - 오늘의 수익 (형광)
  MINER_REVENUE_FLUORESCENT_COUNTS: "miner-revenue-fluorescent-counts",
  MINER_REVENUE_FLUORESCENT_MATERIAL_PRICES: "miner-revenue-fluorescent-material-prices",

  // 시세 자동 반영 전환 공지
  PRICE_SYNC_THANKS_DISMISSED: "price-sync-thanks-dismissed",

  // 채광 - 인챈트
  ENCHANT_BOOK_LIST: "enchant-book-list",
  ENCHANT_IS_REMITTANCE: "enchant-is-remittance",
  ENCHANT_CURRENT_VALUES: "enchant-current-values",
  ENCHANT_PRESET_TAB: "enchant-preset-tab",
} as const
