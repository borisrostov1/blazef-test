const { createApp } = Vue;

const translations = {
  en: {builder:'Builder',frames:'Frame classes',about:'About',heroTitle:'Design your FPV build.',heroCopy:'A clear workspace for exploring frame classes, component choices and estimated build weight.',startBuilding:'Open builder',builderIntro:'Choose a frame class and material, then explore the illustrative component set.',frameSetup:'Frame setup',frameClass:'Frame class',material:'Material',selectedFrame:'Selected frame',stack:'Stack mounting',battery:'Battery reference',referenceLimit:'Reference weight limit',weightEstimate:'Estimated build weight',ofReference:'of reference',weightCaveat:'Indicative estimate only. Verify each component and frame limit with its manufacturer.',components:'Components',illustrativeData:'Illustrative data',noComponentsTitle:'No sample components for this class yet',noComponentsCopy:'The frame class is available. Component examples can be added to the data file as the catalogue grows.',frameClasses:'Frame classes',classes:'classes',class:'Class',use:'Typical use',select:'Select',frameCatalogNote:'Frame-class values are inherited from the initial prototype and are not manufacturer specifications.',aboutTitle:'A practical FPV reference.',aboutCopy:'BLAZEF is being developed as an independent FPV building platform. Product records, technical specifications and store offers will be kept as separate data so that catalogue information can remain independent from advertising.',noticeTitle:'Important:',noticeCopy:'This tool is for general informational and hobby-planning purposes only. Values are illustrative estimates, not verified product specifications or flight recommendations. Always check manufacturer documentation and follow applicable local laws.'},
  ru: {builder:'Конструктор',frames:'Классы рам',about:'О проекте',heroTitle:'Проектируй свою FPV-сборку.',heroCopy:'Рабочее пространство для изучения классов рам, выбора компонентов и предварительного расчёта веса.',startBuilding:'Открыть конструктор',builderIntro:'Выбери класс рамы и материал, затем изучи примерный набор компонентов.',frameSetup:'Параметры рамы',frameClass:'Класс рамы',material:'Материал',selectedFrame:'Выбранная рама',stack:'Крепление стека',battery:'Аккумулятор',referenceLimit:'Ориентир по весу',weightEstimate:'Расчётный вес сборки',ofReference:'от ориентира',weightCaveat:'Только предварительная оценка. Проверяй характеристики компонентов и ограничения рамы у производителя.',components:'Комплектующие',illustrativeData:'Примерные данные',noComponentsTitle:'Для этого класса пока нет примеров компонентов',noComponentsCopy:'Класс рамы доступен. Примеры комплектующих можно добавить в файл данных по мере наполнения каталога.',frameClasses:'Классы рам',classes:'классов',class:'Класс',use:'Назначение',select:'Выбрать',frameCatalogNote:'Значения классов перенесены из первоначального прототипа и не являются спецификациями производителей.',aboutTitle:'Практичный справочник FPV.',aboutCopy:'BLAZEF развивается как независимая платформа для проектирования FPV-сборок. Карточки товаров, технические характеристики и предложения магазинов будут храниться отдельно, чтобы каталог не зависел от рекламы.',noticeTitle:'Важно:',noticeCopy:'Инструмент предназначен только для общей информации и планирования любительских проектов. Значения являются примерными оценками, а не проверенными спецификациями или рекомендациями по полётам. Всегда проверяй документацию производителя и соблюдай местное законодательство.'}
};

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  return response.json();
}

createApp({
  data() {
    return { DATA: { frames: {}, components: {} }, materials: [], orderedFrames: [], lang: localStorage.getItem('blazef-language') || 'en', selectedFrame: '3', selectedMaterial: 'carbon', selection: {}, loadError: false };
  },
  async created() {
    try {
      const [framesData, materialsData, componentsData] = await Promise.all([loadJson('data/frames.json'), loadJson('data/materials.json'), loadJson('data/components.json')]);
      this.DATA.frames = framesData.classes;
      this.materials = materialsData.materials;
      this.DATA.components = componentsData.components;
      this.orderedFrames = Object.keys(this.DATA.frames).sort((a,b) => Number(a)-Number(b));
      if (!this.DATA.frames[this.selectedFrame]) this.selectedFrame = this.orderedFrames[0];
      this.resetSelection();
    } catch (error) {
      console.error(error);
      this.loadError = true;
    }
  },
  computed: {
    currentFrame() { return this.DATA.frames[this.selectedFrame] || {weights:{carbon:0},maxWeight:1,props:'',stack:'—',battery:'—',note:{}}; },
    currentComponents() { return this.DATA.components[this.selectedFrame] || {}; },
    hasCatalog() { return Object.keys(this.currentComponents).length > 0; },
    frameWeight() { return this.currentFrame.weights[this.selectedMaterial] || 0; },
    materialNote() { return this.currentFrame.note?.[this.selectedMaterial] || ''; },
    totalWeight() { let sum=this.frameWeight; Object.entries(this.selection).forEach(([category,id])=>{const items=this.currentComponents[category]||[];const item=items.find(entry=>entry.id===id);if(item)sum+=Number(item.weight)||0;});return Math.round(sum); },
    percentage() { return Math.round(this.totalWeight / Math.max(this.currentFrame.maxWeight,1) * 100); },
    status() { return this.percentage<=65?'ok':this.percentage<=85?'warn':'bad'; },
    statusText() { if(this.percentage<=65)return this.lang==='ru'?'Низкая доля от условного ориентира веса.':'Below the indicative reference weight.';if(this.percentage<=85)return this.lang==='ru'?'Средняя доля от условного ориентира веса.':'Moderate share of the indicative reference weight.';if(this.percentage<=100)return this.lang==='ru'?'Вес близок к условному ориентиру. Проверь спецификации.':'Close to the indicative reference. Check specifications.';return this.lang==='ru'?'Выше условного ориентира. Проверь исходные данные и ограничения производителя.':'Above the indicative reference. Check source data and manufacturer limits.'; },
    barWidth() { return Math.min(this.percentage,100)+'%'; }
  },
  watch: {
    selectedFrame() { this.resetSelection(); },
    lang(value) { localStorage.setItem('blazef-language',value); document.documentElement.lang=value; }
  },
  methods: {
    t(key) { return translations[this.lang]?.[key] || translations.en[key] || key; },
    frameName(key) { return this.DATA.frames[key]?.name || key; },
    slug(value) { return String(value).toLowerCase().replace(/[^a-z0-9]+/g,'-'); },
    resetSelection() { const next={};Object.entries(this.currentComponents).forEach(([category,items])=>{if(items.length)next[category]=items[0].id;});this.selection=next;if(!this.currentFrame.weights[this.selectedMaterial])this.selectedMaterial=Object.keys(this.currentFrame.weights)[0]||'carbon'; }
  }
}).mount('#app');
